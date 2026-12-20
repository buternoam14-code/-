import { getFunctions, httpsCallable } from 'firebase/functions';
import { app } from './firebase';
import type { CoffeePack } from './components/CoffeeShopTab';

/**
 * Local demo toggle:
 * - true: adds the selected pack's coffee locally for testing without calling Stripe.
 * - false: calls the Firebase Cloud Function `createCoffeeCheckout` and redirects to Stripe Checkout.
 */
export const USE_DEMO_PAYMENTS = false;

const ALLOWED_CHECKOUT_HOSTS = ['checkout.stripe.com'];

function isSafeStripeCheckoutUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return null;
    if (ALLOWED_CHECKOUT_HOSTS.includes(parsed.hostname)) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Starts a coffee pack purchase.
 * Prices and final coffee credits in production mode are determined exclusively on the server.
 */
export async function startCoffeeCheckout(
  packId: CoffeePack['id'],
): Promise<'demo' | 'redirect'> {
  if (USE_DEMO_PAYMENTS) {
    return 'demo';
  }

  const functions = getFunctions(app);
  const createCheckout = httpsCallable<
    { packId: CoffeePack['id']; returnUrl: string },
    { url: string }
  >(functions, 'createCoffeeCheckout');

  const returnUrl = window.location.origin;
  const result = await createCheckout({ packId, returnUrl });
  const safeUrl = isSafeStripeCheckoutUrl(result.data?.url ?? '');

  if (!safeUrl) {
    throw new Error('לא התקבל קישור תשלום מאובטח תקין.');
  }

  window.location.assign(safeUrl);
  return 'redirect';
}
