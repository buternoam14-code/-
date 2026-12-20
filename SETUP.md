# הגדרת Firebase + Stripe (ריצת איילון)

> לפני הפריסה ודא שפרויקט ה-Firebase שלך הוא בבעלותך ומשודרג לתוכנית **Blaze** (נדרש להרצת Cloud Functions ו-Stripe Secrets).

הרץ את 4 הפקודות הבאות בטרמינל מתוך תיקיית הפרויקט (ולאחר התקנת התלויות בתיקיית `functions` עם `npm --prefix functions install`):

1. התחברות לחשבון Firebase:
```bash
firebase login
```

2. בחירת הפרויקט:
```bash
firebase use continual-gateway-f07pf
```

3. הגדרת מפתחות Stripe כ-Secrets בצד השרת:
```bash
firebase functions:secrets:set STRIPE_SECRET_KEY && firebase functions:secrets:set STRIPE_WEBHOOK_SECRET
```

4. פריסת חוקי האבטחה ופונקציות התשלום:
```bash
firebase deploy --only firestore:rules,functions
```

לאחר הפריסה:
- העתק את כתובת ה-Webhook של `stripeWebhook` והגדר אותה בדשבורד של Stripe עבור האירוע `checkout.session.completed`.
- שנה בקובץ `src/paymentsClient.ts` את `USE_DEMO_PAYMENTS` מ-`true` ל-`false`.
