import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGalleryAndOrder } from "@/components/storefront/ProductGalleryAndOrder";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicProductBySlug, getPublicSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };

  const primaryImg = product.primary_image?.image_url || product.images?.[0]?.image_url;
  return {
    title: product.name,
    description:
      product.description?.slice(0, 155) ||
      `${product.name} (${product.sku}) — Order directly via WhatsApp at POPLABELS.`,
    openGraph: {
      title: `${product.name} | POPLABELS`,
      description: product.description?.slice(0, 155) || product.name,
      images: primaryImg ? [{ url: primaryImg }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, product] = await Promise.all([
    getPublicSettings(),
    getPublicProductBySlug(slug),
  ]);

  if (!product) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description || product.name,
    image: product.images?.map((i) => i.image_url) || [],
    brand: {
      "@type": "Brand",
      name: settings.brand_name || "POPLABELS",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: settings.currency || "INR",
      price: product.effective_price,
      availability: product.in_stock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <StorefrontShell settings={settings}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductGalleryAndOrder product={product} settings={settings} />
    </StorefrontShell>
  );
}
