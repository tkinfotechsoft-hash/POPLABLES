"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, RefreshCw } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminDashboard } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const data = await getAdminDashboard();
      setStats(data);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      if (isManual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const timer = setInterval(() => {
      fetchStats(false);
    }, 10000);
    return () => clearInterval(timer);
  }, [fetchStats]);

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
          className="inline-flex items-center gap-2 bg-[#FE0032] text-white px-4 py-2 text-xs uppercase tracking-[0.18em] hover:bg-[#FE0032]/90 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Product
        </Link>
      }
    >
      {error && (
        <div className="bg-[#FE0032]/10 border border-[#FE0032]/30 text-[#FE0032] px-4 py-3 text-xs mb-6">
          {error}
        </div>
      )}

      {!stats ? (
        <p className="text-xs uppercase tracking-[0.2em] text-[#313E60]">
          Loading dashboard metrics...
        </p>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {cards.map((c) => (
              <div key={c.label} className="bg-[#313E60] border border-[#030B18]/10 p-5 space-y-2 text-[#F5EAE4]">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#F5EAE4]/75">{c.label}</p>
                <p className="font-serif text-3xl text-white">{c.value}</p>
              </div>
            ))}
            {stats.database_storage && (
              <div className="bg-[#313E60] border border-[#030B18]/10 p-5 space-y-2 text-[#F5EAE4]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#F5EAE4]/75">
                    Database Storage
                  </p>
                  <button
                    type="button"
                    onClick={() => fetchStats(true)}
                    title="Refresh live Supabase storage"
                    className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#F5EAE4]/85 hover:text-white transition"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FE0032] animate-pulse" />
                    <span>Live</span>
                    <RefreshCw className={refreshing ? "w-3 h-3 animate-spin" : "w-3 h-3"} />
                  </button>
                </div>
                <p className="font-serif text-3xl text-white">
                  {stats.database_storage.formatted}
                </p>
                <div className="w-full h-1 bg-[#030B18]/40 overflow-hidden">
                  <div
                    className="h-full bg-[#FE0032] transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(2, (stats.database_storage.used_mb / stats.database_storage.limit_mb) * 100)
                      )}%`,
                    }}
                  />
                </div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#F5EAE4]/75">
                  {stats.database_storage.used_mb} / {stats.database_storage.limit_mb} MB •{" "}
                  {stats.database_storage.engine}
                </p>
              </div>
            )}
          </div>

          <div className="bg-white border border-[#030B18]/10 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#030B18]">
                Recently Added Products
              </h2>
              <Link
                href="/admin/products"
                className="text-xs uppercase tracking-[0.18em] text-[#313E60] hover:text-[#FE0032] transition"
              >
                Manage All →
              </Link>
            </div>

            {stats.recently_added.length === 0 ? (
              <p className="text-sm text-[#313E60] py-4">
                No products created yet. Add your first product to populate the storefront.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#030B18]/10 text-[10px] uppercase tracking-[0.2em] text-[#313E60]">
                      <th className="py-3 pr-4">Product</th>
                      <th className="py-3 pr-4">SKU</th>
                      <th className="py-3 pr-4">Category</th>
                      <th className="py-3 pr-4">Price</th>
                      <th className="py-3 pr-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recently_added.map((p) => (
                      <tr key={p.id} className="border-b border-[#F5EAE4]">
                        <td className="py-3 pr-4 font-medium text-[#030B18]">
                          <Link href={`/admin/products/${p.id}`} className="hover:text-[#FE0032] transition">
                            {p.name}
                          </Link>
                        </td>
                        <td className="py-3 pr-4 text-[#313E60]">{p.sku}</td>
                        <td className="py-3 pr-4 text-[#030B18]">{p.category_name}</td>
                        <td className="py-3 pr-4 text-[#030B18]">{p.effective_price}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={
                              p.is_published
                                ? "bg-[#313E60] text-[#F5EAE4] px-2 py-0.5 text-[10px] uppercase tracking-wider"
                                : "bg-[#F5EAE4] text-[#030B18]/75 px-2 py-0.5 text-[10px] uppercase tracking-wider"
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
