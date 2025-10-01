"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "relative overflow-hidden inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-[colors,transform,shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/50 disabled:pointer-events-none disabled:opacity-50 gap-2 active:translate-y-[1px] active:scale-[0.98] hover:shadow-sm",
  {
    variants: {
      variant: {
        default:
          "bg-foreground text-background hover:bg-foreground/90",
        outline:
          "border border-foreground/20 bg-transparent hover:bg-foreground/5",
        ghost:
          "bg-transparent hover:bg-foreground/5",
        subtle:
          "bg-foreground/10 text-foreground hover:bg-foreground/15",
      },
      size: {
        sm: "h-9 px-3",
        md: "h-10 px-4",
        lg: "h-11 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    const [ripples, setRipples] = React.useState<Array<{ id: number; x: number; y: number }>>([]);
    const idRef = React.useRef(0);
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        onMouseDown={(e) => {
          const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const id = ++idRef.current;
          setRipples((r) => [...r, { id, x, y }]);
          setTimeout(() => setRipples((r) => r.filter((rr) => rr.id !== id)), 600);
        }}
        {...props}
      >
        {ripples.map((r) => (
          <span
            key={r.id}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/20 animate-[ripple_600ms_ease-out]"
            style={{ left: r.x, top: r.y, width: 12, height: 12 }}
          />
        ))}
      </button>
    );
  }
);
Button.displayName = "Button";
