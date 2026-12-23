"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Edit3, Eye, EyeOff, Plus, Search, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdminToast } from "@/components/admin/AdminToast";
import { DeleteConfirmModal } from "@/components/admin/DeleteConfirmModal";
import { adminRequest } from "@/lib/api";
import type { PaginatedResponse, Product } from "@/lib/types";

export default function AdminProductsPage() {
  const toast = useAdminToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (genderFilter) qs.set("gender", genderFilter);
      qs.set("page_size", "50");
      const res = await adminRequest<PaginatedResponse<Product>>(`/products/?${qs.toString()}`);
      setProducts(res.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [genderFilter]);

  const togglePublish = async (p: Product) => {
    try {
      await adminRequest(`/products/${p.id}/`, {
        method: "PATCH",
        body: JSON.stringify({ is_published: !p.is_published }),
      });
      setProducts((prev) =>
        prev.map((item) =>
          item.id === p.id ? { ...item, is_published: !item.is_published } : item
        )
      );
      toast.success(p.is_published ? "Product moved to drafts." : "Product published.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update status";
      setError(msg);
      toast.error(msg);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminRequest(`/products/${deleteTarget.id}/`, { method: "DELETE" });
      setProducts((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      toast.success("Product deleted.");
      setDeleteTarget(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to delete product";
      setError(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminShell
      title="Products"
      actions={
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 bg-[#FE0032] text-white px-4 py-2 text-xs uppercase tracking-[0.18em] hover:bg-[#FE0032]/90 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          New Product
        </Link>
      }
    >
      <div className="space-y-6">
        {error && (
          <div className="bg-[#FE0032]/10 border border-[#FE0032]/30 text-[#FE0032] px-4 py-3 text-xs">
            {error}
          </div>
        )}

        <div className="bg-white border border-[#030B18]/10 p-4 flex flex-col sm:flex-row gap-3 justify-between">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadProducts();
            }}
            className="flex items-center gap-2 border border-[#030B18]/20 px-3 py-2 flex-1 max-w-md"
          >
            <Search className="w-4 h-4 text-[#313E60]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or SKU..."
              className="w-full text-xs text-[#030B18] focus:outline-none"
            />
            <button type="submit" className="text-[11px] uppercase tracking-wider font-medium text-[#030B18] hover:text-[#FE0032]">
              Search
            </button>
          </form>

          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="border border-[#030B18]/20 px-3 py-2 text-xs bg-white text-[#030B18]"
          >
            <option value="">All Genders</option>
            <option value="men">Men</option>
            <option value="unisex">Unisex</option>
          </select>
        </div>

        <div className="bg-white border border-[#030B18]/10 overflow-x-auto">
          {loading ? (
            <p className="p-6 text-xs uppercase tracking-[0.2em] text-[#313E60]">
              Loading products...
            </p>
          ) : products.length === 0 ? (
            <p className="p-8 text-sm text-center text-[#313E60]">
              No products found.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#030B18]/10 text-[10px] uppercase tracking-[0.2em] text-[#313E60]">
                  <th className="p-4">Product</th>
                  <th className="p-4">SKU</th>
                  <th className="p-4">Gender / Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b border-[#F5EAE4] hover:bg-[#F5EAE4]/40">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-12 bg-[#F5EAE4] shrink-0 overflow-hidden">
                          {p.primary_image?.image_url && (
                            <Image
                              src={p.primary_image.image_url}
                              alt={p.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <span className="font-medium text-[#030B18]">{p.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-[#313E60]">{p.sku}</td>
                    <td className="p-4 capitalize text-[#030B18]">
                      {p.gender} / {p.category_name}
                    </td>
                    <td className="p-4 text-[#030B18]">
                      {p.effective_price}
                      {p.discount_percentage > 0 && (
                        <span className="ml-1.5 text-[10px] text-[#FE0032] font-medium">
                          (-{p.discount_percentage}%)
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => togglePublish(p)}
                        className={
                          p.is_published
                            ? "inline-flex items-center gap-1 bg-[#313E60] text-[#F5EAE4] px-2.5 py-1 text-[10px] uppercase tracking-wider"
                            : "inline-flex items-center gap-1 bg-[#F5EAE4] text-[#030B18]/75 px-2.5 py-1 text-[10px] uppercase tracking-wider"
                        }
                      >
                        {p.is_published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        {p.is_published ? "Published" : "Draft"}
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="inline-flex p-1.5 hover:bg-[#F5EAE4] text-[#030B18]"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="inline-flex p-1.5 hover:bg-[#FE0032]/10 text-[#FE0032]"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}" (${deleteTarget.sku})? This action cannot be undone.`
            : ""
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminShell>
  );
}
