"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { adminRequest } from "@/lib/api";
import type { Category, Gender, Product, ProductImage, ProductVariant } from "@/lib/types";
import { useAdminToast } from "./AdminToast";
import { CloudinaryImageUploader } from "./CloudinaryImageUploader";

const DEFAULT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

export function ProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const toast = useAdminToast();
  const isEdit = Boolean(productId);

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [slug, setSlug] = useState("");
  const [gender, setGender] = useState<Gender>("men");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [description, setDescription] = useState("");
  const [fabricCare, setFabricCare] = useState("");
  const [regularPrice, setRegularPrice] = useState("");
  const [offerPrice, setOfferPrice] = useState("");

  const [inStock, setInStock] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isTrending, setIsTrending] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  const [images, setImages] = useState<ProductImage[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([
    { size: "M", colour: "Black", colour_hex: "#171717", is_available: true },
  ]);

  useEffect(() => {
    adminRequest<Category[]>("/categories/")
      .then((cats) => {
        setCategories(cats);
        if (!isEdit && cats.length > 0 && !category) {
          setCategory(cats[0].id);
        }
      })
      .catch(() => {});

    if (isEdit && productId) {
      adminRequest<Product>(`/products/${productId}/`)
        .then((p) => {
          setName(p.name);
          setSku(p.sku);
          setSlug(p.slug);
          setGender(p.gender);
          setCategory(p.category);
          setSubcategory(p.subcategory || "");
          setDescription(p.description || "");
          setFabricCare(p.fabric_care || "");
          setRegularPrice(p.regular_price);
          setOfferPrice(p.offer_price || "");
          setInStock(p.in_stock);
          setIsFeatured(p.is_featured);
          setIsNewArrival(p.is_new_arrival);
          setIsTrending(p.is_trending);
          setIsBestseller(p.is_bestseller);
          setIsPublished(p.is_published);
          setImages(p.images || []);
          setVariants(p.variants && p.variants.length > 0 ? p.variants : []);
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [isEdit, productId]);

  const discountPreview = useMemo(() => {
    const reg = parseFloat(regularPrice);
    const off = parseFloat(offerPrice);
    if (!Number.isNaN(reg) && !Number.isNaN(off) && reg > 0 && off > 0 && off < reg) {
      return Math.round(((reg - off) / reg) * 100);
    }
    return 0;
  }, [regularPrice, offerPrice]);

  const addVariant = () => {
    setVariants([...variants, { size: "L", colour: "Ivory", colour_hex: "#F5F3EF", is_available: true }]);
  };

  const addQuickSizes = () => {
    const existingKeys = new Set(variants.map((v) => `${v.size}-${v.colour}`));
    const colour = variants[0]?.colour || "Black";
    const hex = variants[0]?.colour_hex || "#171717";
    const additions = DEFAULT_SIZES.filter((s) => !existingKeys.has(`${s}-${colour}`)).map((s) => ({
      size: s,
      colour,
      colour_hex: hex,
      is_available: true,
    }));
    setVariants([...variants, ...additions]);
  };

  const updateVariant = (idx: number, patch: Partial<ProductVariant>) => {
    setVariants(variants.map((v, i) => (i === idx ? { ...v, ...patch } : v)));
  };

  const removeVariant = (idx: number) => {
    setVariants(variants.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const reg = parseFloat(regularPrice);
    const off = offerPrice.trim() ? parseFloat(offerPrice) : null;
    if (Number.isNaN(reg) || reg <= 0) {
      const msg = "Regular price must be greater than 0.";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (off !== null && (Number.isNaN(off) || off <= 0 || off >= reg)) {
      const msg = "Offer price must be greater than 0 and lower than regular price.";
      setError(msg);
      toast.error(msg);
      return;
    }
    setSaving(true);

    try {
      const payload = {
        name,
        sku,
        slug: slug.trim() || undefined,
        gender,
        category,
        subcategory,
        description,
        fabric_care: fabricCare,
        regular_price: regularPrice,
        offer_price: offerPrice.trim() ? offerPrice : null,
        in_stock: inStock,
        is_featured: isFeatured,
        is_new_arrival: isNewArrival,
        is_trending: isTrending,
        is_bestseller: isBestseller,
        is_published: isPublished,
        images: images.map((img, i) => ({
          image_url: img.image_url,
          public_id: img.public_id,
          alt_text: img.alt_text || name,
          is_primary: img.is_primary,
          display_order: i,
        })),
        variants,
      };

      if (isEdit && productId) {
        await adminRequest(`/products/${productId}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Product updated successfully.");
      } else {
        await adminRequest("/products/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Product created successfully.");
      }

      router.push("/admin/products");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save product";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-xs uppercase tracking-[0.2em] text-[#313E60]">Loading product...</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="bg-[#FE0032]/10 border border-[#FE0032]/30 text-[#FE0032] px-4 py-3 text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-[#030B18]/10 p-6 space-y-5">
            <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#030B18]">Basic Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  Product Name *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Tailored Double-Breasted Blazer"
                  className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none focus:border-[#030B18]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  SKU *
                </label>
                <input
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="PL-M-JK-001"
                  className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none focus:border-[#030B18]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  URL Slug (auto if blank)
                </label>
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="tailored-double-breasted-blazer"
                  className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none focus:border-[#030B18]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  Gender *
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Gender)}
                  className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm bg-white text-[#030B18] focus:outline-none focus:border-[#030B18]"
                >
                  <option value="men">Men</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  Category *
                </label>
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm bg-white text-[#030B18] focus:outline-none focus:border-[#030B18]"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.gender})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  Subcategory
                </label>
                <input
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  placeholder="e.g. Linen Blazers"
                  className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none focus:border-[#030B18]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Editorial description, fit, silhouette..."
                  className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none focus:border-[#030B18]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                  Composition &amp; Care
                </label>
                <textarea
                  rows={2}
                  value={fabricCare}
                  onChange={(e) => setFabricCare(e.target.value)}
                  placeholder="100% Organic Linen. Dry clean only."
                  className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none focus:border-[#030B18]"
                />
              </div>
            </div>
          </div>

          {/* Cloudinary Images */}
          <div className="bg-white border border-[#030B18]/10 p-6 space-y-4">
            <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#030B18]">
              Product Images (Cloudinary)
            </h2>
            <CloudinaryImageUploader images={images} onChange={setImages} folder="poplabels/products" />
          </div>

          {/* Variants */}
          <div className="bg-white border border-[#030B18]/10 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#030B18]">
                Sizes &amp; Colours
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={addQuickSizes}
                  className="border border-[#030B18]/25 px-3 py-1.5 text-[11px] uppercase tracking-wider text-[#030B18] hover:border-[#030B18]"
                >
                  + Add S–XXL
                </button>
                <button
                  type="button"
                  onClick={addVariant}
                  className="inline-flex items-center gap-1 bg-[#313E60] text-white px-3 py-1.5 text-[11px] uppercase tracking-wider"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Variant
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {variants.map((v, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-center border border-[#030B18]/10 p-2.5"
                >
                  <input
                    value={v.size}
                    onChange={(e) => updateVariant(idx, { size: e.target.value })}
                    placeholder="Size"
                    className="col-span-3 border border-[#030B18]/20 px-2.5 py-1.5 text-xs text-[#030B18]"
                  />
                  <input
                    value={v.colour}
                    onChange={(e) => updateVariant(idx, { colour: e.target.value })}
                    placeholder="Colour"
                    className="col-span-4 border border-[#030B18]/20 px-2.5 py-1.5 text-xs text-[#030B18]"
                  />
                  <input
                    type="color"
                    value={v.colour_hex || "#030B18"}
                    onChange={(e) => updateVariant(idx, { colour_hex: e.target.value })}
                    className="col-span-2 h-8 w-full border border-[#030B18]/20 cursor-pointer"
                  />
                  <label className="col-span-2 flex items-center gap-1.5 text-[11px] text-[#030B18]">
                    <input
                      type="checkbox"
                      checked={v.is_available}
                      onChange={(e) => updateVariant(idx, { is_available: e.target.checked })}
                      className="accent-[#FE0032]"
                    />
                    Avail
                  </label>
                  <button
                    type="button"
                    onClick={() => removeVariant(idx)}
                    className="col-span-1 text-[#FE0032] hover:opacity-70 flex justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Side Column */}
        <div className="space-y-6">
          <div className="bg-white border border-[#030B18]/10 p-6 space-y-4">
            <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#030B18]">Pricing</h2>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                Regular Price *
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="1"
                value={regularPrice}
                onChange={(e) => setRegularPrice(e.target.value)}
                className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none focus:border-[#030B18]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                Offer Price (optional)
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18] focus:outline-none focus:border-[#030B18]"
              />
              {discountPreview > 0 && (
                <p className="text-xs text-[#FE0032] font-medium mt-1.5">
                  Auto-calculated discount: {discountPreview}% OFF
                </p>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#030B18]/10 p-6 space-y-3.5">
            <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#030B18]">Visibility &amp; Status</h2>

            {[
              { label: "Published (Visible on Storefront)", checked: isPublished, set: setIsPublished },
              { label: "In Stock", checked: inStock, set: setInStock },
              { label: "New Arrival", checked: isNewArrival, set: setIsNewArrival },
              { label: "Featured Product", checked: isFeatured, set: setIsFeatured },
              { label: "Trending Product", checked: isTrending, set: setIsTrending },
              { label: "Bestseller", checked: isBestseller, set: setIsBestseller },
            ].map((item) => (
              <label key={item.label} className="flex items-center gap-2.5 text-xs cursor-pointer text-[#030B18]">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.set(e.target.checked)}
                  className="w-4 h-4 accent-[#FE0032]"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#FE0032] text-white py-3.5 text-xs uppercase tracking-[0.22em] hover:bg-[#FE0032]/90 disabled:opacity-50 transition"
          >
            {saving ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
          </button>
        </div>
      </div>
    </form>
  );
}
