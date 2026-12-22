import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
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
    default: "POPLABELS | Contemporary Luxury Fashion",
    template: "%s | POPLABELS",
  },
  description:
    "POPLABELS is a contemporary men's fashion house. Explore curated collections and order directly via WhatsApp.",
  openGraph: {
    type: "website",
    siteName: "POPLABELS",
    title: "POPLABELS | Contemporary Luxury Fashion",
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
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-white text-[#171717] selection:bg-[#171717] selection:text-white"
      >
        <PageLoaderBar />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
