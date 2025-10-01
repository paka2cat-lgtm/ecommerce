import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { Parallax } from "@/components/motion/parallax";

export default function Home() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
      {/* Hero */}
      <section className="grid gap-10 md:grid-cols-2 items-center">
        <Reveal className="space-y-6">
          <p className="inline-flex items-center gap-2 text-sm rounded-full px-3 py-1 bg-muted text-muted-foreground w-fit">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            Kenya-first commerce in KES
          </p>
          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight">
            Shop premium products with effortless speed
          </h1>
          <p className="text-foreground/70 text-lg">
            Elevated UI, smooth animations, and delightful micro-interactions — built for Kenya.
          </p>
          <div className="flex gap-3">
            <Link href="/collections/all"><Button>Shop now</Button></Link>
            <Link href="/collections/all"><Button variant="outline">Browse collections</Button></Link>
          </div>
        </Reveal>
        <Parallax>
          <div className="justify-self-center rounded-card border border-foreground/10 p-6 md:p-10 bg-card/70 backdrop-blur">
            <Image
              src="/window.svg"
              alt="Hero illustration"
              width={260}
              height={260}
              className="opacity-80"
            />
          </div>
        </Parallax>
      </section>

      {/* Features */}
      <section className="mt-16 md:mt-24 grid gap-6 md:grid-cols-3">
        {[
          { title: "Fast delivery", desc: "Same-day in Nairobi, next-day nationwide." },
          { title: "Secure checkout", desc: "Trusted payments and data privacy." },
          { title: "Quality support", desc: "Local team ready to help you." },
        ].map((f, i) => (
          <Reveal key={i} delay={0.05 * i} className="rounded-card border border-foreground/10 p-6 bg-card/60">
            <h3 className="font-medium text-lg">{f.title}</h3>
            <p className="text-sm text-foreground/70 mt-2">{f.desc}</p>
          </Reveal>
        ))}
      </section>

      {/* Teaser grid */}
      <section className="mt-16 md:mt-24">
        <Reveal>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Explore categories</h2>
        </Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {["New arrivals", "Best sellers", "Essentials"].map((label, i) => (
            <Reveal key={i} delay={0.06 * i}>
              <div className="group relative overflow-hidden rounded-card border border-foreground/10 bg-card">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="bg-aurora" />
                </div>
                <div className="aspect-[16/10]" />
                <div className="p-4 flex items-center justify-between">
                  <span className="font-medium">{label}</span>
                  <Button variant="subtle">Shop</Button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
