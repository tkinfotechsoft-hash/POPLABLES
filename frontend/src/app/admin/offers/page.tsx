"use client";

import { useEffect, useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdminToast } from "@/components/admin/AdminToast";
import { DeleteConfirmModal } from "@/components/admin/DeleteConfirmModal";
import { adminRequest } from "@/lib/api";
import type { Offer, PaginatedResponse, Product } from "@/lib/types";

export default function AdminOffersPage() {
  const toast = useAdminToast();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [badgeText, setBadgeText] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Offer | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    adminRequest<Offer[]>("/offers/")
      .then(setOffers)
      .catch((err) => setError(err.message));
    adminRequest<PaginatedResponse<Product>>("/products/?page_size=100")
      .then((res) => setProducts(res.results))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setBadgeText("");
    setStartDate("");
    setEndDate("");
    setIsActive(true);
    setSelectedProducts([]);
  };

  const startEdit = (o: Offer) => {
    setEditingId(o.id);
    setTitle(o.title);
    setDescription(o.description || "");
    setBadgeText(o.badge_text || "");
    setStartDate(o.start_date.slice(0, 16));
    setEndDate(o.end_date.slice(0, 16));
    setIsActive(o.is_active);
    setSelectedProducts(o.products || []);
  };

  const toggleProduct = (id: string) => {
    setSelectedProducts((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const payload = {
        title,
        description,
        badge_text: badgeText,
        start_date: new Date(startDate).toISOString(),
        end_date: new Date(endDate).toISOString(),
        is_active: isActive,
        products: selectedProducts,
      };
      if (editingId) {
        await adminRequest(`/offers/${editingId}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Offer updated.");
      } else {
        await adminRequest("/offers/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Offer created.");
      }
      resetForm();
      load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save offer";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminRequest(`/offers/${deleteTarget.id}/`, { method: "DELETE" });
      toast.success("Offer deleted.");
      setDeleteTarget(null);
      load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to delete offer";
      setError(msg);
      toast.error(msg);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminShell title="Offers & Discounts">
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 text-xs mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#171717]/10 p-6 space-y-4 self-start"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xs uppercase tracking-[0.2em] font-medium">
              {editingId ? "Edit Offer" : "Create Offer"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-[11px] uppercase text-[#B8B1A5] hover:text-[#171717]"
              >
                Cancel
              </button>
            )}
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1">Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Private Seasonal Sale"
              className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1">Badge Text</label>
            <input
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              placeholder="UP TO 30% OFF"
              className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1">
                Start Date *
              </label>
              <input
                required
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full border border-[#171717]/20 px-2.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1">
                End Date *
              </label>
              <input
                required
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full border border-[#171717]/20 px-2.5 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-[#171717]/20 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5">
              Featured Products in Offer
            </label>
            <div className="max-h-40 overflow-y-auto border border-[#171717]/15 p-2.5 space-y-1.5">
              {products.map((p) => (
                <label key={p.id} className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedProducts.includes(p.id)}
                    onChange={() => toggleProduct(p.id)}
                    className="accent-[#171717]"
                  />
                  <span className="truncate">
                    {p.name} ({p.sku})
                  </span>
                </label>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-[#171717]"
            />
            Active Campaign
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#171717] text-white py-3 text-xs uppercase tracking-[0.2em]"
          >
            <Plus className="w-3.5 h-3.5" />
            {saving ? "Saving..." : editingId ? "Update Offer" : "Create Offer"}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {offers.length === 0 ? (
            <div className="bg-white border border-[#171717]/10 p-8 text-center text-sm text-[#171717]/60">
              No offers created yet. Set offer prices on individual products or create a campaign here.
            </div>
          ) : (
            offers.map((o) => (
              <div
                key={o.id}
                className="bg-white border border-[#171717]/10 p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  {o.badge_text && (
                    <span className="inline-block bg-[#171717] text-white text-[10px] uppercase tracking-wider px-2 py-0.5">
                      {o.badge_text}
                    </span>
                  )}
                  <h3 className="font-medium text-sm">{o.title}</h3>
                  <p className="text-xs text-[#B8B1A5]">
                    {new Date(o.start_date).toLocaleDateString()} –{" "}
                    {new Date(o.end_date).toLocaleDateString()} •{" "}
                    {o.is_active ? "Active" : "Inactive"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => startEdit(o)} className="p-2 hover:bg-[#F5F3EF]">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(o)}
                    className="p-2 hover:bg-rose-50 text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Offer"
        message={
          deleteTarget
            ? `Are you sure you want to delete the offer "${deleteTarget.title}"?`
            : ""
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminShell>
  );
}
