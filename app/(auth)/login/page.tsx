import { LoginForm } from "@/components/auth/login-form";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            ⏱ TimeTrack PL
          </h1>
          <p className="mt-2 text-muted-foreground">Zaloguj się do swojego konta</p>
        </div>
        <LoginForm />
        <p className="text-center text-sm text-muted-foreground">
          Nie masz konta?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Zarejestruj się
          </Link>
        </p>
      </div>
    </div>
  );
}
