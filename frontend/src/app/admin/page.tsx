"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminDashboard } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminDashboard()
      .then(setStats)
      .catch((err) => setError(err.message));
  }, []);

  const cards = stats
    ? [
        { label: "Total Products", value: stats.total_products },
        { label: "Published", value: stats.published_products },
        { label: "Drafts", value: stats.draft_products },
        { label: "Men's Products", value: stats.mens_products },
        { label: "Total Categories", value: stats.total_categories },
        { label: "On Offer / Discount", value: stats.discounted_products },
      ]
    : [];

  return (
    <AdminShell
      title="Dashboard"
      actions={
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 bg-[#171717] text-white px-4 py-2 text-xs uppercase tracking-[0.18em] hover:bg-[#171717]/85 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Product
        </Link>
      }
    >
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 text-xs mb-6">
          {error}
        </div>
      )}

      {!stats ? (
        <p className="text-xs uppercase tracking-[0.2em] text-[#171717]/60">
          Loading dashboard metrics...
        </p>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {cards.map((c) => (
              <div key={c.label} className="bg-white border border-[#171717]/10 p-5 space-y-2">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#B8B1A5]">{c.label}</p>
                <p className="font-serif text-3xl text-[#171717]">{c.value}</p>
              </div>
            ))}
            {stats.database_storage && (
              <div className="bg-white border border-[#171717]/10 p-5 space-y-2">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#B8B1A5]">
                  Database Storage
                </p>
                <p className="font-serif text-3xl text-[#171717]">
                  {stats.database_storage.formatted}
                </p>
                <div className="w-full h-1 bg-[#F5F3EF] overflow-hidden">
                  <div
                    className="h-full bg-[#171717]"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(2, (stats.database_storage.used_mb / stats.database_storage.limit_mb) * 100)
                      )}%`,
                    }}
                  />
                </div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#171717]/60">
                  {stats.database_storage.used_mb} / {stats.database_storage.limit_mb} MB •{" "}
                  {stats.database_storage.engine}
                </p>
              </div>
            )}
          </div>

          <div className="bg-white border border-[#171717]/10 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs uppercase tracking-[0.2em] font-medium">
                Recently Added Products
              </h2>
              <Link
                href="/admin/products"
                className="text-xs uppercase tracking-[0.18em] text-[#B8B1A5] hover:text-[#171717]"
              >
                Manage All →
              </Link>
            </div>

            {stats.recently_added.length === 0 ? (
              <p className="text-sm text-[#171717]/60 py-4">
                No products created yet. Add your first product to populate the storefront.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#171717]/10 text-[10px] uppercase tracking-[0.2em] text-[#B8B1A5]">
                      <th className="py-3 pr-4">Product</th>
                      <th className="py-3 pr-4">SKU</th>
                      <th className="py-3 pr-4">Category</th>
                      <th className="py-3 pr-4">Price</th>
                      <th className="py-3 pr-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recently_added.map((p) => (
                      <tr key={p.id} className="border-b border-[#F5F3EF]">
                        <td className="py-3 pr-4 font-medium">
                          <Link href={`/admin/products/${p.id}`} className="hover:underline">
                            {p.name}
                          </Link>
                        </td>
                        <td className="py-3 pr-4 text-[#171717]/70">{p.sku}</td>
                        <td className="py-3 pr-4">{p.category_name}</td>
                        <td className="py-3 pr-4">{p.effective_price}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={
                              p.is_published
                                ? "bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[10px] uppercase tracking-wider"
                                : "bg-[#F5F3EF] text-[#171717]/70 px-2 py-0.5 text-[10px] uppercase tracking-wider"
                            }
                          >
                            {p.is_published ? "Published" : "Draft"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
