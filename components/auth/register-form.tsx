"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { signUp } from "@/actions/auth";
import { registerSchema, type RegisterInput } from "@/lib/validations";

export function RegisterForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", fullName: "" },
  });

  async function onSubmit(data: RegisterInput) {
    setLoading(true);
    const result = await signUp(data.email, data.password, data.fullName);
    if (result?.error) {
      toast.error(result.error);
    } else {
      setSuccess(true);
      toast.success(result.success);
    }
    setLoading(false);
  }

  if (success) {
    return (
      <div className="bg-card border rounded-xl p-6 text-center space-y-2">
        <div className="text-4xl">📧</div>
        <h2 className="font-semibold">Sprawdź swoją skrzynkę!</h2>
        <p className="text-muted-foreground text-sm">
          Wysłaliśmy link potwierdzający na Twój adres email.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border rounded-xl p-6 shadow-sm">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Imię i nazwisko</FormLabel>
                <FormControl>
                  <Input placeholder="Jan Kowalski" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="ty@przykład.pl" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Hasło</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="min. 6 znaków" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Utwórz konto (14 dni za darmo)
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            Rejestrując się, akceptujesz regulamin i politykę prywatności.
          </p>
        </form>
      </Form>
    </div>
  );
}
