import type { Metadata } from "next";
import { CartPageClient } from "@/components/storefront/CartPageClient";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shopping Bag",
};

export default async function CartPage() {
  const settings = await getPublicSettings();
  return (
    <StorefrontShell settings={settings}>
      <CartPageClient currency={settings.currency} />
    </StorefrontShell>
  );
}
