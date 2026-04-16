"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Subscription } from "@/types";

export function useSubscription() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function fetchSub() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .single();

      setSubscription(data as Subscription | null);
      setLoading(false);
    }

    fetchSub();
  }, []);

  const hasAccess = (): boolean => {
    if (!subscription) return false;
    if (subscription.status === "active") return true;
    if (subscription.status === "trialing" && subscription.trial_ends_at) {
      return new Date(subscription.trial_ends_at) > new Date();
    }
    return false;
  };

  const daysLeft = (): number | null => {
    if (!subscription?.trial_ends_at) return null;
    if (subscription.status !== "trialing") return null;
    const diff = new Date(subscription.trial_ends_at).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  return { subscription, loading, hasAccess: hasAccess(), daysLeft: daysLeft() };
}
