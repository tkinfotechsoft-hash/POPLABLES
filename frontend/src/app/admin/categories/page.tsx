"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdminToast } from "@/components/admin/AdminToast";
import { CloudinaryImageUploader } from "@/components/admin/CloudinaryImageUploader";
import { DeleteConfirmModal } from "@/components/admin/DeleteConfirmModal";
import { adminRequest } from "@/lib/api";
import type { Category, Gender, ProductImage } from "@/lib/types";

export default function AdminCategoriesPage() {
  const toast = useAdminToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [gender, setGender] = useState<Gender>("men");
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    adminRequest<Category[]>("/categories/")
      .then(setCategories)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setGender("men");
    setDescription("");
    setDisplayOrder(0);
    setIsActive(true);
    setImages([]);
  };

  const startEdit = (c: Category) => {
    setEditingId(c.id);
    setName(c.name);
    setSlug(c.slug);
    setGender(c.gender);
    setDescription(c.description || "");
    setDisplayOrder(c.display_order);
    setIsActive(c.is_active);
    setImages(
      c.image_url
        ? [
            {
              image_url: c.image_url,
              public_id: c.image_public_id,
              alt_text: c.name,
              is_primary: true,
              display_order: 0,
            },
          ]
        : []
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const payload = {
        name,
        slug: slug.trim() || undefined,
        gender,
        description,
        display_order: Number(displayOrder) || 0,
        is_active: isActive,
        image_url: images[0]?.image_url || "",
        image_public_id: images[0]?.public_id || "",
      };

      if (editingId) {
        await adminRequest(`/categories/${editingId}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Category updated.");
      } else {
        await adminRequest("/categories/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Category created.");
      }
      resetForm();
      load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save category";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setError("");
    setDeleting(true);
    try {
      await adminRequest(`/categories/${deleteTarget.id}/`, { method: "DELETE" });
      toast.success("Category deleted.");
      setDeleteTarget(null);
      load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to delete category";
      setError(msg);
      toast.error(msg);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminShell title="Categories">
      {error && (
        <div className="bg-[#FE0032]/10 border border-[#FE0032]/30 text-[#FE0032] px-4 py-3 text-xs mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#030B18]/10 p-6 space-y-4 self-start"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#030B18]">
              {editingId ? "Edit Category" : "Create Category"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-[11px] uppercase tracking-wider text-[#313E60] hover:text-[#FE0032]"
              >
                Cancel
              </button>
            )}
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Linen Shirts"
              className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full border border-[#030B18]/20 px-3 py-2 text-sm bg-white text-[#030B18]"
              >
                <option value="men">Men</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">Order</label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">Slug</label>
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="auto-generated if blank"
              className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
              Category Image
            </label>
            <CloudinaryImageUploader
              images={images}
              onChange={setImages}
              folder="poplabels/categories"
              multiple={false}
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-[#030B18]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-[#FE0032]"
            />
            Active (visible on storefront)
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#FE0032] text-white py-3 text-xs uppercase tracking-[0.2em] hover:bg-[#FE0032]/90 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            {saving ? "Saving..." : editingId ? "Update Category" : "Create Category"}
          </button>
        </form>

        <div className="lg:col-span-7 bg-white border border-[#030B18]/10 overflow-x-auto self-start">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#030B18]/10 text-[10px] uppercase tracking-[0.2em] text-[#313E60]">
                <th className="p-4">Category</th>
                <th className="p-4">Gender</th>
                <th className="p-4">Order</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id} className="border-b border-[#F5EAE4]">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-12 bg-[#F5EAE4] shrink-0 overflow-hidden">
                        {c.image_url && (
                          <Image src={c.image_url} alt={c.name} fill sizes="40px" className="object-cover" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-[#030B18]">{c.name}</p>
                        <p className="text-[11px] text-[#313E60]">{c.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 capitalize text-[#030B18]">{c.gender}</td>
                  <td className="p-4 text-[#030B18]">{c.display_order}</td>
                  <td className="p-4">
                    <span
                      className={
                        c.is_active
                          ? "bg-[#313E60] text-[#F5EAE4] px-2 py-0.5 text-[10px] uppercase"
                          : "bg-[#F5EAE4] text-[#030B18]/70 px-2 py-0.5 text-[10px] uppercase"
                      }
                    >
                      {c.is_active ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => startEdit(c)}
                      className="p-1.5 hover:bg-[#F5EAE4] text-[#030B18]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(c)}
                      className="p-1.5 hover:bg-[#FE0032]/10 text-[#FE0032]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={
          deleteTarget
            ? `Are you sure you want to delete the category "${deleteTarget.name}"?`
            : ""
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminShell>
  );
}
