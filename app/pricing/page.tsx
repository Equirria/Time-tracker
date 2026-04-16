import { createClient } from "@/lib/supabase/server";
import { PricingCards } from "@/components/pricing/pricing-cards";
import type { Subscription } from "@/types";

export default async function PricingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let subscription: Subscription | null = null;

  if (user) {
    const { data } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .single();
    subscription = data as Subscription | null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight">
            Prosty cennik dla freelancerów
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Zacznij z 14-dniowym darmowym trialem. Bez karty kredytowej.
          </p>
        </div>

        <PricingCards subscription={subscription} />

        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>Masz pytania? Napisz do nas na <strong>pomoc@timetrack.pl</strong></p>
          <p className="mt-1">Anuluj w dowolnej chwili. Bez ukrytych kosztów.</p>
        </div>
      </div>
    </div>
  );
}
