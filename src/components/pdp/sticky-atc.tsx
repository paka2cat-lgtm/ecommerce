"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/currency";

export function StickyATC({ price }: { price: number }) {
  const [visible, setVisible] = React.useState(false);
  React.useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className={`fixed inset-x-0 bottom-4 z-40 px-4 md:hidden transition-transform ${visible ? "translate-y-0" : "translate-y-24"}`}>
      <div className="mx-auto max-w-7xl rounded-card border border-foreground/10 bg-card/90 backdrop-blur p-3 flex items-center justify-between">
        <div className="text-sm">
          <div className="text-foreground/70">Price</div>
          <div className="font-medium">{formatCurrency(price)}</div>
        </div>
        <Button> Add to cart </Button>
      </div>
    </div>
  );
}
