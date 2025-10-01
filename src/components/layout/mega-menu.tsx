"use client";

import * as React from "react";
import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import Link from "next/link";
import { categories } from "@/lib/catalog";

export function MegaMenu() {
  return (
    <NavigationMenu.Root className="relative z-50">
      <NavigationMenu.List className="flex items-center gap-2">
        <NavigationMenu.Item>
          <NavigationMenu.Trigger className="nav-trigger rounded-md px-3 py-2 text-sm hover:bg-foreground/5">
            Shop
          </NavigationMenu.Trigger>
<NavigationMenu.Content className="nav-content absolute left-0 top-full mt-2 w-[min(720px,92vw)] rounded-card border border-foreground/10 bg-card p-4 shadow-xl">
            <div className="grid gap-3 sm:grid-cols-3">
              {categories
                .filter((c) => c.slug !== "all")
                .map((c) => (
                  <Link
                    key={c.slug}
                    href={`/collections/${c.slug}`}
                    className="rounded-md border border-foreground/10 px-3 py-3 hover:bg-foreground/5"
                  >
                    <div className="font-medium">{c.name}</div>
                    <div className="text-xs text-foreground/70">Explore {c.name}</div>
                  </Link>
                ))}
            </div>
            <div className="mt-3 text-xs text-foreground/60">Popular categories at a glance.</div>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
        <NavigationMenu.Item>
          <Link href="/collections/all" className="rounded-md px-3 py-2 text-sm hover:bg-foreground/5">
            All
          </Link>
        </NavigationMenu.Item>
        <NavigationMenu.Item>
          <Link href="/search" className="rounded-md px-3 py-2 text-sm hover:bg-foreground/5">
            Search
          </Link>
        </NavigationMenu.Item>
      </NavigationMenu.List>
    </NavigationMenu.Root>
  );
}
