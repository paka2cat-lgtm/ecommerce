"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import { Product } from "@/lib/types";
import { formatCurrency } from "@/lib/currency";
import { VariantPicker } from "@/components/pdp/variant-picker";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/app/cart/actions";
import { motion, AnimatePresence } from "framer-motion";

export function QuickView({ product }: { product: Product }) {
  const [open, setOpen] = React.useState(false);
  const price = product.variants[0]?.price ?? 0;
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="pointer-events-auto rounded-md border border-foreground/20 bg-card/80 backdrop-blur px-3 py-1.5 text-sm hover:bg-foreground/5">
          Quick view
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <AnimatePresence>
          {open && (
            <>
              <Dialog.Overlay asChild>
                <motion.div className="fixed inset-0 bg-black/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <motion.div
                  className="fixed left-1/2 top-24 z-50 w-[min(840px,94vw)] -translate-x-1/2 rounded-card border border-foreground/10 bg-card p-4 shadow-xl"
                  initial={{ opacity: 0, scale: 0.96, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }}
exit={{ opacity: 0, scale: 0.98, y: 6, transition: { type: "spring", stiffness: 260, damping: 26 } }}
                >
                  <motion.div className="grid gap-6 md:grid-cols-2" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <div className="relative rounded-card border border-foreground/10 bg-card p-4">
              <div className="aspect-square relative">
                <Image src={product.images[0]?.url || "/window.svg"} alt={product.title} fill className="object-contain" />
              </div>
            </div>
            <div className="space-y-4">
              <h2 className="text-xl font-semibold tracking-tight">{product.title}</h2>
              <div className="text-foreground/70 text-sm">{product.subtitle}</div>
              <div className="font-medium">{formatCurrency(price)}</div>
              <VariantPicker variants={product.variants} />
              <form action={addToCart} className="flex items-center gap-3">
                <input type="hidden" name="productId" value={product.id} />
                <input type="hidden" name="qty" value={1} />
                <Button onClick={() => setOpen(false)}>Add to cart</Button>
                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                  Close
                </Button>
              </form>
            </div>
          </motion.div>
                </motion.div>
              </Dialog.Content>
            </>
          )}
        </AnimatePresence>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
