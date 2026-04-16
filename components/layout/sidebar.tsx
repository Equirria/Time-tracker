"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Timer, FolderOpen, List, BarChart3, FileText, CreditCard, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { signOut } from "@/actions/auth";

const navItems = [
  { href: "/dashboard", label: "Timer", icon: Timer },
  { href: "/projects", label: "Projekty", icon: FolderOpen },
  { href: "/entries", label: "Wpisy", icon: List },
  { href: "/stats", label: "Statystyki", icon: BarChart3 },
  { href: "/reports", label: "Raporty", icon: FileText },
  { href: "/pricing", label: "Plan", icon: CreditCard },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-60 border-r bg-card min-h-screen px-3 py-4">
      <div className="mb-8 px-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-2xl">⏱</span>
          <span className="font-bold text-lg tracking-tight">TimeTrack PL</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === href || pathname.startsWith(href + "/")
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>

      <form action={signOut}>
        <Button variant="ghost" size="sm" type="submit" className="w-full justify-start gap-3 text-muted-foreground">
          <LogOut className="h-4 w-4" />
          Wyloguj się
        </Button>
      </form>
    </aside>
  );
}
