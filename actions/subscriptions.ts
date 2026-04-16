"use server";

import { createClient } from "@/lib/supabase/server";
import { getStripe, STRIPE_PRO_PRICE_ID, createOrRetrieveCustomer } from "@/lib/stripe";

export async function getSubscription() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .single();

  return data;
}

export async function checkFeatureAccess(): Promise<boolean> {
  const sub = await getSubscription();
  if (!sub) return false;

  if (sub.status === "active") return true;

  if (sub.status === "trialing" && sub.trial_ends_at) {
    return new Date(sub.trial_ends_at) > new Date();
  }

  return false;
}

export async function createCheckoutSession() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Nie zalogowany" };

  const stripe = getStripe();
  const sub = await getSubscription();
  const customerId = await createOrRetrieveCustomer(
    user.id,
    user.email!,
    sub?.stripe_customer_id
  );

  if (sub?.stripe_customer_id !== customerId) {
    await supabase
      .from("subscriptions")
      .update({ stripe_customer_id: customerId })
      .eq("user_id", user.id);
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ["card"],
    line_items: [{ price: STRIPE_PRO_PRICE_ID, quantity: 1 }],
    mode: "subscription",
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?checkout=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?checkout=canceled`,
    metadata: { supabase_user_id: user.id },
  });

  return { url: session.url };
}

export async function createPortalSession() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Nie zalogowany" };

  const stripe = getStripe();
  const sub = await getSubscription();
  if (!sub?.stripe_customer_id) return { error: "Brak aktywnej subskrypcji" };

  const session = await stripe.billingPortal.sessions.create({
    customer: sub.stripe_customer_id,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
  });

  return { url: session.url };
}
