"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Timer, FolderOpen, List, BarChart3, FileText, CreditCard, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Timer", icon: Timer },
  { href: "/projects", label: "Projekty", icon: FolderOpen },
  { href: "/entries", label: "Wpisy", icon: List },
  { href: "/stats", label: "Statystyki", icon: BarChart3 },
  { href: "/reports", label: "Raporty", icon: FileText },
  { href: "/pricing", label: "Plan", icon: CreditCard },
];

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-60 p-0">
        <SheetHeader className="px-4 pt-4 pb-2">
          <SheetTitle className="flex items-center gap-2 text-left">
            <span className="text-2xl">⏱</span>
            <span className="font-bold">TimeTrack PL</span>
          </SheetTitle>
        </SheetHeader>
        <nav className="px-3 py-2 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                pathname === href
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
