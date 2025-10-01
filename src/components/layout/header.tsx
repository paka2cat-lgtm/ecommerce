"use client";

import * as React from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { MegaMenu } from "@/components/layout/mega-menu";
import { CommandPaletteButton } from "@/components/command-palette";
import { Button } from "@/components/ui/button";

export function Header() {
  const [scrolled, setScrolled] = React.useState(false);
  const { data: session, status } = useSession();
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled ? "true" : undefined}
      className={cn(
        "sticky top-0 z-50 w-full backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-foreground/10 transition-[box-shadow,background-color]",
        scrolled && "shadow-[0_6px_24px_-12px_rgb(0_0_0_/_0.2)]"
      )}
    >
      <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Ecom Luxe
        </Link>
        <nav className="hidden md:flex items-center gap-4 text-sm text-foreground/80">
          <MegaMenu />
          <Link href="/cart" className="rounded-md px-3 py-2 hover:bg-foreground/5">
            Cart
          </Link>
          {status === "loading" ? (
            <div className="w-20 h-6 bg-muted rounded" />
          ) : session ? (
            <>
              <Link href="/account" className="rounded-md px-3 py-2 hover:bg-foreground/5">
                Account
              </Link>
              {(session.user as any)?.role === "ADMIN" && (
                <Link href="/admin" className="rounded-md px-3 py-2 hover:bg-foreground/5">
                  Admin
                </Link>
              )}
              <Button variant="ghost" onClick={() => signOut({ callbackUrl: "/" })} size="sm">
                Sign Out
              </Button>
            </>
          ) : (
            <Link href="/auth/signin" className="rounded-md px-3 py-2 hover:bg-foreground/5">
              Sign In
            </Link>
          )}
          <CommandPaletteButton />
          <ThemeToggle />
        </nav>
        <div className="md:hidden flex items-center gap-2">
          <CommandPaletteButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
