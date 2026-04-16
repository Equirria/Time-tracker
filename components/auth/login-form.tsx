"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { signIn, sendMagicLink } from "@/actions/auth";
import { loginSchema, magicLinkSchema, type LoginInput, type MagicLinkInput } from "@/lib/validations";

export function LoginForm() {
  const [mode, setMode] = useState<"password" | "magic">("password");
  const [loading, setLoading] = useState(false);

  const passwordForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const magicForm = useForm<MagicLinkInput>({
    resolver: zodResolver(magicLinkSchema),
    defaultValues: { email: "" },
  });

  async function onPasswordSubmit(data: LoginInput) {
    setLoading(true);
    const result = await signIn(data.email, data.password);
    if (result?.error) {
      toast.error(result.error);
    }
    setLoading(false);
  }

  async function onMagicSubmit(data: MagicLinkInput) {
    setLoading(true);
    const result = await sendMagicLink(data.email);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success(result.success);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-4 bg-card border rounded-xl p-6 shadow-sm">
      <div className="flex gap-2">
        <Button
          variant={mode === "password" ? "default" : "outline"}
          size="sm"
          className="flex-1"
          onClick={() => setMode("password")}
          type="button"
        >
          Hasło
        </Button>
        <Button
          variant={mode === "magic" ? "default" : "outline"}
          size="sm"
          className="flex-1"
          onClick={() => setMode("magic")}
          type="button"
        >
          Magic Link
        </Button>
      </div>

      <Separator />

      {mode === "password" ? (
        <Form {...passwordForm}>
          <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
            <FormField
              control={passwordForm.control}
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
              control={passwordForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hasło</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Zaloguj się
            </Button>
          </form>
        </Form>
      ) : (
        <Form {...magicForm}>
          <form onSubmit={magicForm.handleSubmit(onMagicSubmit)} className="space-y-4">
            <FormField
              control={magicForm.control}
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
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Wyślij Magic Link
            </Button>
          </form>
        </Form>
      )}
    </div>
  );
}
