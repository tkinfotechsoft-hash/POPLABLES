import type { Metadata } from "next";
import { CheckoutClient } from "@/components/storefront/CheckoutClient";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "WhatsApp Checkout",
};

export default async function CheckoutPage() {
  const settings = await getPublicSettings();
  return (
    <StorefrontShell settings={settings}>
      <CheckoutClient settings={settings} />
    </StorefrontShell>
  );
}
