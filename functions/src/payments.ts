import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import Stripe from 'stripe';

const FIRESTORE_DATABASE_ID = 'ai-studio-1e69afab-2d0b-4593-b12a-788cf86d4013';

const app = getApps().length ? getApp() : initializeApp();
const db = getFirestore(app, FIRESTORE_DATABASE_ID);

const STRIPE_SECRET_KEY = defineSecret('STRIPE_SECRET_KEY');
const STRIPE_WEBHOOK_SECRET = defineSecret('STRIPE_WEBHOOK_SECRET');

// Server-side authoritative catalog (never trust prices or coffee amounts from the browser)
const PACKS = {
  pack_1000: { name: '1,000 קפה - ריצת איילון', coffee: 1000, amountAgorot: 300 },
  pack_5000: { name: '5,000 קפה - ריצת איילון', coffee: 5000, amountAgorot: 800 },
  pack_10000: { name: '10,000 קפה - ריצת איילון', coffee: 10000, amountAgorot: 1500 },
  pack_15000: { name: '15,000 קפה - ריצת איילון', coffee: 15000, amountAgorot: 2000 },
} as const;

type PackId = keyof typeof PACKS;

function sanitizeReturnUrl(raw: unknown): string {
  const fallback = 'https://ais-pre-cyi3zuaedak3sxga3wpajn-350893852335.europe-west3.run.app';
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    const parsed = new URL(raw);
    const isHttps = parsed.protocol === 'https:';
    const isLocalDev =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if (!isHttps && !isLocalDev) return fallback;
    return parsed.origin;
  } catch {
    return fallback;
  }
}

/**
 * 1. Creates a Stripe Checkout session and returns the hosted checkout URL.
 * Requires the caller to be authenticated with Firebase Auth.
 */
export const createCoffeeCheckout = onCall(
  { secrets: [STRIPE_SECRET_KEY] },
  async (request) => {
    const uid = request.auth?.uid;
    if (!uid) {
      throw new HttpsError('unauthenticated', 'צריך להתחבר כדי לקנות קפה.');
    }

    const packId = String(request.data?.packId ?? '') as PackId;
    if (!Object.prototype.hasOwnProperty.call(PACKS, packId)) {
      throw new HttpsError('invalid-argument', 'חבילת קפה לא תקינה.');
    }
    const pack = PACKS[packId];

    const returnUrl = sanitizeReturnUrl(request.data?.returnUrl);
    const stripe = new Stripe(STRIPE_SECRET_KEY.value());

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      currency: 'ils',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'ils',
            unit_amount: pack.amountAgorot,
            product_data: { name: pack.name },
          },
        },
      ],
      success_url: `${returnUrl}?payment=success`,
      cancel_url: `${returnUrl}?payment=cancelled`,
      metadata: {
        uid,
        packId,
        coffee: String(pack.coffee),
      },
    });

    if (!session.url) {
      throw new HttpsError('internal', 'לא נוצר קישור תשלום.');
    }

    return { url: session.url };
  },
);

/**
 * 2. Stripe Webhook invoked automatically after payment succeeds.
 * Atomically records a receipt in `processedPayments/{session.id}` and increments
 * `users/{uid}.coffee` so duplicate webhook retries can never double-credit.
 */
export const stripeWebhook = onRequest(
  { secrets: [STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET] },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).send('Method Not Allowed');
      return;
    }

    const sig = req.headers['stripe-signature'];
    if (typeof sig !== 'string' || !sig) {
      res.status(400).send('Missing signature');
      return;
    }

    const stripe = new Stripe(STRIPE_SECRET_KEY.value());
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        req.rawBody,
        sig,
        STRIPE_WEBHOOK_SECRET.value(),
      );
    } catch {
      res.status(400).send('Invalid signature');
      return;
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status !== 'paid') {
        res.json({ received: true });
        return;
      }

      const uid = session.metadata?.uid;
      const packId = session.metadata?.packId as PackId | undefined;
      const serverPack = packId && Object.prototype.hasOwnProperty.call(PACKS, packId)
        ? PACKS[packId]
        : null;
      const coffeeAmount = serverPack ? serverPack.coffee : 0;

      if (!uid || !/^[a-zA-Z0-9_-]{1,128}$/.test(uid) || coffeeAmount <= 0) {
        res.json({ received: true });
        return;
      }

      const receiptRef = db.collection('processedPayments').doc(session.id);
      const userRef = db.collection('users').doc(uid);

      await db.runTransaction(async (tx) => {
        const already = await tx.get(receiptRef);
        if (already.exists) return;

        tx.set(receiptRef, {
          uid,
          coffee: coffeeAmount,
          packId: packId ?? '',
          createdAt: FieldValue.serverTimestamp(),
        });
        tx.set(
          userRef,
          {
            coffee: FieldValue.increment(coffeeAmount),
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true },
        );
      });
    }

    res.json({ received: true });
  },
);
