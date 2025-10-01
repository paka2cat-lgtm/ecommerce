"use client";

import * as React from "react";
import { Variant } from "@/lib/types";
import { Button } from "@/components/ui/button";

export function VariantPicker({
  variants,
  onChange,
}: {
  variants: Variant[];
  onChange?: (variantId: string) => void;
}) {
  const [selected, setSelected] = React.useState(variants[0]?.id);

  React.useEffect(() => {
    if (selected && onChange) onChange(selected);
  }, [selected, onChange]);

  if (!variants?.length) return null;

  return (
    <div className="space-y-2">
      <div className="text-sm text-foreground/70">Choose variant</div>
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => (
          <Button
            key={v.id}
            type="button"
            variant={v.id === selected ? "default" : "outline"}
            onClick={() => setSelected(v.id)}
            className="px-3"
          >
            {v.title || v.sku}
          </Button>
        ))}
      </div>
      {/* Hidden input for forms if needed */}
      <input type="hidden" name="variantId" value={selected} />
    </div>
  );
}
