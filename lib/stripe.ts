import Stripe from "stripe";

// Lazily constructed so the app doesn't crash at build time when
// STRIPE_SECRET_KEY isn't set yet (e.g. before you've created a Stripe account).
let _stripe: Stripe | null = null;

export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error(
      "STRIPE_SECRET_KEY is not set — add it to .env.local (see README) before using checkout."
    );
  }
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return _stripe;
}
