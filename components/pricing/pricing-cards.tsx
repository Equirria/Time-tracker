"use client";

import { useState } from "react";
import { Check, Loader2, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Subscription } from "@/types";

interface PricingCardsProps {
  subscription: Subscription | null;
}

const proFeatures = [
  "Nieograniczone projekty i klienci",
  "Śledzenie czasu bez limitu",
  "Generowanie raportów PDF",
  "Eksport do CSV",
  "Dane firmowe i logo w raporcie",
  "Wsparcie e-mail",
];

const freeFeatures = [
  "Śledzenie czasu",
  "Do 3 projektów",
  "Podgląd wpisów",
];

export function PricingCards({ subscription }: PricingCardsProps) {
  const [loading, setLoading] = useState(false);

  const isActive = subscription?.status === "active";
  const isTrialing = subscription?.status === "trialing";
  const daysLeft = subscription?.trial_ends_at
    ? Math.max(0, Math.ceil((new Date(subscription.trial_ends_at).getTime() - Date.now()) / 86400000))
    : 0;

  async function handleUpgrade() {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error(data.error || "Błąd płatności");
      }
    } catch {
      toast.error("Błąd połączenia");
    }
    setLoading(false);
  }

  async function handlePortal() {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error(data.error || "Błąd");
      }
    } catch {
      toast.error("Błąd połączenia");
    }
    setLoading(false);
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 max-w-3xl mx-auto">
      {/* Free tier */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle>Bezpłatny</CardTitle>
          <CardDescription>Na zawsze za darmo</CardDescription>
          <div className="text-3xl font-bold">0 zł<span className="text-base font-normal text-muted-foreground">/mies.</span></div>
        </CardHeader>
        <CardContent className="space-y-2">
          {freeFeatures.map((f) => (
            <div key={f} className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">{f}</span>
            </div>
          ))}
        </CardContent>
        <CardFooter>
          <Button variant="outline" className="w-full" disabled>
            Twój obecny plan
          </Button>
        </CardFooter>
      </Card>

      {/* Pro tier */}
      <Card className="border-2 border-primary relative">
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="px-3 py-1">
            <Zap className="h-3 w-3 mr-1" />
            Najpopularniejszy
          </Badge>
        </div>
        <CardHeader>
          <CardTitle>Pro</CardTitle>
          <CardDescription>
            {isTrialing && daysLeft > 0 ? (
              <span className="text-orange-500 font-medium">
                Trial: {daysLeft} {daysLeft === 1 ? "dzień" : "dni"} pozostało
              </span>
            ) : (
              "Wszystkie funkcje"
            )}
          </CardDescription>
          <div className="text-3xl font-bold">
            49 zł<span className="text-base font-normal text-muted-foreground">/mies.</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {proFeatures.map((f) => (
            <div key={f} className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-primary" />
              {f}
            </div>
          ))}
        </CardContent>
        <CardFooter>
          {isActive ? (
            <Button className="w-full" variant="outline" onClick={handlePortal} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Zarządzaj subskrypcją
            </Button>
          ) : (
            <Button className="w-full" onClick={handleUpgrade} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isTrialing ? "Przejdź na Pro" : "Kup teraz – 49 zł/mies."}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
