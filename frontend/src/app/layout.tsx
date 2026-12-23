import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { PageLoaderBar } from "@/components/PageLoader";
import { CartProvider } from "@/components/storefront/CartProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "POPLABELZ | Contemporary Luxury Fashion",
    template: "%s | POPLABELZ",
  },
  description:
    "POPLABELZ is a contemporary men's fashion house. Explore curated collections and order directly via WhatsApp.",
  openGraph: {
    type: "website",
    siteName: "POPLABELZ",
    title: "POPLABELZ | Contemporary Luxury Fashion",
    description:
      "Minimalist luxury clothing for men. Browse editorial collections and order effortlessly through WhatsApp.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable} h-full`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#F5EAE4] text-[#030B18] selection:bg-[#030B18] selection:text-[#F5EAE4]"
      >
        <MotionProvider>
          <PageLoaderBar />
          <CartProvider>{children}</CartProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
