import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

// Example endpoint for funding a campaign's budget via Stripe Checkout.
// NOT wired into any button yet — the campaign form (app/brand/campaigns/new)
// creates campaigns without requiring payment first, so a brand can fund
// manually (bank transfer) while you validate the model. Once you're ready to
// require real Stripe payment before a campaign goes active, POST here with
// { campaignId, amountRon } from the campaign form and check `campaigns.status`
// stays "pending_review" (not "active") until your Stripe webhook confirms
// the session completed — otherwise a brand could mark their own campaign
// active without ever paying.
export async function POST(req: NextRequest) {
  const { campaignId, amountRon } = await req.json();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "not authenticated" }, { status: 401 });
  }

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "ron",
          product_data: { name: `Clipa — buget campanie ${campaignId}` },
          unit_amount: Math.round(Number(amountRon) * 100),
        },
        quantity: 1,
      },
    ],
    success_url: `${req.nextUrl.origin}/brand/campaigns/${campaignId}?funded=1`,
    cancel_url: `${req.nextUrl.origin}/brand/campaigns/${campaignId}`,
    metadata: { campaignId, userId: user.id },
  });

  return NextResponse.json({ url: session.url });
}
