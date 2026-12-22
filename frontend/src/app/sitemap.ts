import type { MetadataRoute } from "next";
import { getPublicCategories, getPublicProducts } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://poplabels.vercel.app";

  const staticRoutes = [
    "",
    "/men",
    "/women",
    "/new-arrivals",
    "/offers",
    "/search",
    "/about",
    "/contact",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
  }));

  const [categories, products] = await Promise.all([
    getPublicCategories(),
    getPublicProducts({ page_size: 100 }),
  ]);

  const categoryRoutes = categories.map((c) => ({
    url: `${siteUrl}/category/${c.slug}`,
    lastModified: new Date(c.updated_at || Date.now()),
  }));

  const productRoutes = products.results.map((p) => ({
    url: `${siteUrl}/products/${p.slug}`,
    lastModified: new Date(p.updated_at || Date.now()),
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
