import Stripe from "stripe";

let client: Stripe | undefined;

export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  return (client ??= new Stripe(key));
}

// DEMO_MODE=true: placeholder catalog, no Stripe calls, no real orders. Never enable in production.
export const demoMode = () => process.env.DEMO_MODE === "true";

export const ordersOpen = () => demoMode() || process.env.ORDERS_OPEN === "true";

export function baseUrl(): string {
  const u = process.env.PUBLIC_BASE_URL;
  if (!u) throw new Error("PUBLIC_BASE_URL is not set");
  return u.replace(/\/$/, "");
}
