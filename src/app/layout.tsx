import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Header } from "@/components/layout/header";
import { Providers } from "@/components/providers";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Ecom Luxe",
  description: "A next-generation commerce experience.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-KE" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Providers>
          <ThemeProvider>
            <Header />
            <div className="relative">
              <div className="bg-aurora"></div>
              <div className="absolute inset-0 bg-grid"></div>
            </div>
            <main className="relative min-h-[calc(100dvh-4rem)]">
              {children}
            </main>
            <footer className="border-t border-foreground/10 py-8 text-center text-sm text-foreground/60">
              <div className="mx-auto max-w-7xl px-6">© {new Date().getFullYear()} Ecom Luxe</div>
            </footer>
            <Toaster />
          </ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}
