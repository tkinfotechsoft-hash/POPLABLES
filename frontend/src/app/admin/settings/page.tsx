"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdminToast } from "@/components/admin/AdminToast";
import { CloudinaryImageUploader } from "@/components/admin/CloudinaryImageUploader";
import { adminRequest } from "@/lib/api";
import type { ProductImage, StoreSettings } from "@/lib/types";

export default function AdminStoreSettingsPage() {
  const toast = useAdminToast();
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [logoImg, setLogoImg] = useState<ProductImage[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    adminRequest<StoreSettings>("/settings/")
      .then((data) => {
        setSettings(data);
        if (data.logo_url) {
          setLogoImg([
            {
              image_url: data.logo_url,
              public_id: data.logo_public_id,
              alt_text: data.brand_name,
              is_primary: true,
              display_order: 0,
            },
          ]);
        }
      })
      .catch((err) => setError(err.message));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setError("");
    setSavedMsg("");
    setSaving(true);
    try {
      const updated = await adminRequest<StoreSettings>("/settings/", {
        method: "PUT",
        body: JSON.stringify({
          ...settings,
          logo_url: logoImg[0]?.image_url || "",
          logo_public_id: logoImg[0]?.public_id || "",
        }),
      });
      setSettings(updated);
      setSavedMsg("Store settings updated successfully.");
      toast.success("Store settings saved.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save settings";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell title="Store Settings">
      {error && (
        <div className="bg-[#FE0032]/10 border border-[#FE0032]/30 text-[#FE0032] px-4 py-3 text-xs mb-6">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="bg-[#313E60] text-[#F5EAE4] px-4 py-3 text-xs mb-6">
          {savedMsg}
        </div>
      )}

      {!settings ? (
        <p className="text-xs uppercase tracking-[0.2em] text-[#313E60]">
          Loading settings...
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="max-w-3xl bg-white border border-[#030B18]/10 p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                Brand Name
              </label>
              <input
                value={settings.brand_name}
                onChange={(e) => setSettings({ ...settings, brand_name: e.target.value })}
                className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                Currency
              </label>
              <select
                value={settings.currency}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm bg-white text-[#030B18]"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="AED">AED</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                WhatsApp Number (with country code) *
              </label>
              <input
                required
                value={settings.whatsapp_number}
                onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                placeholder="918072474131"
                className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                Contact Email
              </label>
              <input
                type="email"
                value={settings.contact_email}
                onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                Instagram URL
              </label>
              <input
                type="url"
                value={settings.instagram_url}
                onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                placeholder="https://instagram.com/poplabels"
                className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
                Facebook URL
              </label>
              <input
                type="url"
                value={settings.facebook_url}
                onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
                placeholder="https://facebook.com/poplabels"
                className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
              Announcement Bar Text
            </label>
            <input
              value={settings.announcement_text}
              onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
              className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18]"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
              Store Description
            </label>
            <textarea
              rows={3}
              value={settings.store_description}
              onChange={(e) => setSettings({ ...settings, store_description: e.target.value })}
              className="w-full border border-[#030B18]/20 px-3.5 py-2.5 text-sm text-[#030B18]"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5 text-[#030B18]">
              Brand Logo (Cloudinary)
            </label>
            <CloudinaryImageUploader
              images={logoImg}
              onChange={setLogoImg}
              folder="poplabels/brand"
              multiple={false}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#FE0032] text-white px-7 py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-[#FE0032]/90 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </form>
      )}
    </AdminShell>
  );
}
