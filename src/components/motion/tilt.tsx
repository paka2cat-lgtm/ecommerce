"use client";

import * as React from "react";

export function Tilt({
  children,
  max = 6,
  className,
}: {
  children: React.ReactNode;
  max?: number; // degrees
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [style, setStyle] = React.useState<React.CSSProperties>({
    transform: "perspective(800px) rotateX(0deg) rotateY(0deg)",
    transition: "transform 150ms ease-out",
    willChange: "transform",
  });

  const onMouseMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * max).toFixed(2);
    const ry = (px * max).toFixed(2);
    setStyle({
      transform: `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg)`,
      transition: "transform 40ms linear",
      willChange: "transform",
    });
  };

  const onMouseLeave = () => {
    setStyle({
      transform: "perspective(800px) rotateX(0deg) rotateY(0deg)",
      transition: "transform 150ms ease-out",
      willChange: "transform",
    });
  };

  return (
    <div ref={ref} className={className} onMouseMove={onMouseMove} onMouseLeave={onMouseLeave} style={style}>
      {children}
    </div>
  );
}
