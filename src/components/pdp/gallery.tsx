"use client";

import Image from "next/image";
import * as React from "react";

export function Gallery({
  images,
  title,
}: {
  images: { url: string; alt?: string; width?: number; height?: number }[];
  title: string;
}) {
  const [index, setIndex] = React.useState(0);
  const current = images[index] ?? images[0] ?? { url: "/window.svg" };
  const [zoom, setZoom] = React.useState(false);
  const lensRef = React.useRef<HTMLDivElement>(null);
  const onMove = (e: React.MouseEvent) => {
    const el = e.currentTarget as HTMLDivElement;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const lens = lensRef.current;
    if (lens) {
      lens.style.left = `${Math.max(0, Math.min(1, x)) * 100}%`;
      lens.style.top = `${Math.max(0, Math.min(1, y)) * 100}%`;
      lens.style.backgroundPosition = `${x * 100}% ${y * 100}%`;
    }
  };

  return (
    <div className="space-y-3">
      <div
        className="relative overflow-hidden rounded-card border border-foreground/10 bg-card"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={onMove}
      >
        <div className="aspect-square relative">
          <Image
            src={current.url}
            alt={current.alt || title}
            fill
            className={`object-contain p-4 transition-transform duration-500 ${zoom ? "scale-105" : "scale-100"}`}
          />
          {/* Zoom lens */}
          {zoom && (
            <div
              ref={lensRef}
              className="pointer-events-none absolute h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border border-foreground/20 shadow-inner"
              style={{
                backgroundImage: `url(${current.url})`,
                backgroundRepeat: "no-repeat",
                backgroundSize: "320% 320%",
              }}
            />
          )}
        </div>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {images.map((img, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`relative aspect-square rounded-md border ${
              i === index ? "border-primary" : "border-foreground/10"
            } bg-card overflow-hidden`}
            aria-label={`Image ${i + 1}`}
          >
            <Image src={img.url} alt={img.alt || title} fill className="object-contain p-1" />
          </button>
        ))}
      </div>
    </div>
  );
}
