"use client";

import * as React from "react";
import { categories } from "@/lib/catalog";
import { searchProducts } from "@/lib/data";
import Link from "next/link";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";

export function CommandPaletteButton() {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <button
      onClick={() => setOpen(true)}
      className="inline-flex items-center gap-2 rounded-md border border-foreground/20 bg-transparent px-3 py-1.5 text-sm text-foreground/80 hover:bg-foreground/5"
      title="Search (Ctrl/⌘ K)"
    >
      <Search className="h-4 w-4" />
      <span className="hidden sm:inline">Search</span>
      {open && <Palette onClose={() => setOpen(false)} />}
    </button>
  );
}

function Palette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = React.useState("");
  const [cat, setCat] = React.useState<string | "all">("all");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [index, setIndex] = React.useState(0);
  const [results, setResults] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        const data = await searchProducts(q, cat);
        setResults(data.slice(0, 12));
      } catch (error) {
        console.error("Search failed", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [q, cat]);

  React.useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => Math.min(results.length - 1, i + 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(0, i - 1));
    }
    if (e.key === "Enter") {
      const target = results[index];
      if (target) {
        router.push(`/product/${target.slug}`);
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="absolute left-1/2 top-24 w-[min(760px,92vw)] -translate-x-1/2 rounded-card border border-foreground/10 bg-card p-3 shadow-xl">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => { setQ(e.target.value); setIndex(0); }}
            onKeyDown={onKeyDown}
            placeholder="Search products..."
            className="flex-1 rounded-md border border-foreground/20 bg-transparent px-3 py-2"
          />
          <div className="hidden sm:flex items-center gap-2">
            <select
              value={cat}
              onChange={(e) => { setCat(e.target.value as any); setIndex(0); }}
              className="rounded-md border border-foreground/20 bg-transparent px-2 py-2 text-sm"
            >
              <option value="all">All</option>
              {categories.filter(c => c.slug !== "all").map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-2 max-h-[60vh] overflow-auto divide-y divide-foreground/10">
          {loading ? (
            <div className="px-3 py-6 text-sm text-foreground/70">Searching...</div>
          ) : (
            <>
              {results.map((p, i) => (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  className={`block px-3 py-2 hover:bg-foreground/5 ${i === index ? "bg-foreground/5" : ""}`}
                  onClick={onClose}
                  onMouseEnter={() => setIndex(i)}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium">{p.title}</div>
                      <div className="text-xs text-foreground/70">{p.subtitle || ""}</div>
                    </div>
                    <div className="text-xs text-foreground/60 capitalize">{p.categorySlugs[0] || ""}</div>
                  </div>
                </Link>
              ))}
              {results.length === 0 && (
                <div className="px-3 py-6 text-sm text-foreground/70">No results found.</div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
