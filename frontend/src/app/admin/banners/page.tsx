"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Edit3, Film, Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdminToast } from "@/components/admin/AdminToast";
import { CloudinaryImageUploader } from "@/components/admin/CloudinaryImageUploader";
import { CloudinaryVideoUploader } from "@/components/admin/CloudinaryVideoUploader";
import { DeleteConfirmModal } from "@/components/admin/DeleteConfirmModal";
import { adminRequest } from "@/lib/api";
import type { Banner, ProductImage } from "@/lib/types";

interface BannerSnapshot {
  heading: string;
  subtitle: string;
  ctaText: string;
  destinationUrl: string;
  displayOrder: number;
  isVisible: boolean;
  desktopImageUrl: string;
  mobileImageUrl: string;
  desktopVideoUrl: string;
  mobileVideoUrl: string;
  carouselUrls: string[];
  carouselMode: "auto" | "manual";
}

const DEFAULT_SNAPSHOT: BannerSnapshot = {
  heading: "",
  subtitle: "",
  ctaText: "Explore Collection",
  destinationUrl: "/new-arrivals",
  displayOrder: 0,
  isVisible: true,
  desktopImageUrl: "",
  mobileImageUrl: "",
  desktopVideoUrl: "",
  mobileVideoUrl: "",
  carouselUrls: [],
  carouselMode: "auto",
};

export default function AdminBannersPage() {
  const toast = useAdminToast();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [heading, setHeading] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaText, setCtaText] = useState("Explore Collection");
  const [destinationUrl, setDestinationUrl] = useState("/new-arrivals");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [desktopImg, setDesktopImg] = useState<ProductImage[]>([]);
  const [mobileImg, setMobileImg] = useState<ProductImage[]>([]);
  const [desktopVideoUrl, setDesktopVideoUrl] = useState("");
  const [desktopVideoPublicId, setDesktopVideoPublicId] = useState("");
  const [mobileVideoUrl, setMobileVideoUrl] = useState("");
  const [mobileVideoPublicId, setMobileVideoPublicId] = useState("");
  const [carouselImages, setCarouselImages] = useState<ProductImage[]>([]);
  const [carouselMode, setCarouselMode] = useState<"auto" | "manual">("auto");
  const [initialSnapshot, setInitialSnapshot] = useState<BannerSnapshot>(DEFAULT_SNAPSHOT);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Banner | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    adminRequest<Banner[]>("/banners/")
      .then(setBanners)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const hasChanges = useMemo(() => {
    const current: BannerSnapshot = {
      heading,
      subtitle,
      ctaText,
      destinationUrl,
      displayOrder: Number(displayOrder) || 0,
      isVisible,
      desktopImageUrl: desktopImg[0]?.image_url || "",
      mobileImageUrl: mobileImg[0]?.image_url || "",
      desktopVideoUrl,
      mobileVideoUrl,
      carouselUrls: carouselImages.map((img) => img.image_url),
      carouselMode,
    };
    return JSON.stringify(current) !== JSON.stringify(initialSnapshot);
  }, [
    heading,
    subtitle,
    ctaText,
    destinationUrl,
    displayOrder,
    isVisible,
    desktopImg,
    mobileImg,
    desktopVideoUrl,
    mobileVideoUrl,
    carouselImages,
    carouselMode,
    initialSnapshot,
  ]);

  const resetForm = () => {
    setEditingId(null);
    setHeading("");
    setSubtitle("");
    setCtaText("Explore Collection");
    setDestinationUrl("/new-arrivals");
    setDisplayOrder(0);
    setIsVisible(true);
    setDesktopImg([]);
    setMobileImg([]);
    setDesktopVideoUrl("");
    setDesktopVideoPublicId("");
    setMobileVideoUrl("");
    setMobileVideoPublicId("");
    setCarouselImages([]);
    setCarouselMode("auto");
    setInitialSnapshot(DEFAULT_SNAPSHOT);
  };

  const startEdit = (b: Banner) => {
    setEditingId(b.id);
    setHeading(b.heading);
    setSubtitle(b.subtitle || "");
    setCtaText(b.cta_text || "Explore Collection");
    setDestinationUrl(b.destination_url || "/new-arrivals");
    setDisplayOrder(b.display_order);
    setIsVisible(b.is_visible);
    setDesktopImg(
      b.desktop_image_url
        ? [{ image_url: b.desktop_image_url, public_id: b.desktop_public_id, alt_text: b.heading, is_primary: true, display_order: 0 }]
        : []
    );
    setMobileImg(
      b.mobile_image_url
        ? [{ image_url: b.mobile_image_url, public_id: b.mobile_public_id, alt_text: b.heading, is_primary: true, display_order: 0 }]
        : []
    );
    setDesktopVideoUrl(b.desktop_video_url || "");
    setDesktopVideoPublicId(b.desktop_video_public_id || "");
    setMobileVideoUrl(b.mobile_video_url || "");
    setMobileVideoPublicId(b.mobile_video_public_id || "");
    const existingCarousel = (b.carousel_images || []).slice(0, 5).map((item, idx) => ({
      image_url: item.image_url,
      public_id: item.public_id || "",
      alt_text: b.heading,
      is_primary: idx === 0,
      display_order: idx,
    }));
    setCarouselImages(existingCarousel);
    setCarouselMode(b.carousel_mode === "manual" ? "manual" : "auto");
    setInitialSnapshot({
      heading: b.heading,
      subtitle: b.subtitle || "",
      ctaText: b.cta_text || "Explore Collection",
      destinationUrl: b.destination_url || "/new-arrivals",
      displayOrder: b.display_order,
      isVisible: b.is_visible,
      desktopImageUrl: b.desktop_image_url || "",
      mobileImageUrl: b.mobile_image_url || "",
      desktopVideoUrl: b.desktop_video_url || "",
      mobileVideoUrl: b.mobile_video_url || "",
      carouselUrls: existingCarousel.map((img) => img.image_url),
      carouselMode: b.carousel_mode === "manual" ? "manual" : "auto",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!desktopImg[0]?.image_url && !desktopVideoUrl && carouselImages.length === 0) {
      setError("Please upload a desktop banner image, hero video, or carousel images.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const payload = {
        heading,
        subtitle,
        cta_text: ctaText,
        destination_url: destinationUrl,
        desktop_image_url: desktopImg[0]?.image_url || "",
        desktop_public_id: desktopImg[0]?.public_id || "",
        mobile_image_url: mobileImg[0]?.image_url || "",
        mobile_public_id: mobileImg[0]?.public_id || "",
        desktop_video_url: desktopVideoUrl,
        desktop_video_public_id: desktopVideoPublicId,
        mobile_video_url: mobileVideoUrl,
        mobile_video_public_id: mobileVideoPublicId,
        carousel_images: carouselImages.slice(0, 5).map((img) => ({
          image_url: img.image_url,
          public_id: img.public_id || "",
        })),
        carousel_mode: carouselMode,
        display_order: Number(displayOrder) || 0,
        is_visible: isVisible,
      };
      if (editingId) {
        await adminRequest(`/banners/${editingId}/`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Banner updated.");
      } else {
        await adminRequest("/banners/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Banner created.");
      }
      resetForm();
      load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save banner";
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
      await adminRequest(`/banners/${deleteTarget.id}/`, { method: "DELETE" });
      toast.success("Banner deleted.");
      setDeleteTarget(null);
      load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to delete banner";
      setError(msg);
      toast.error(msg);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminShell title="Homepage Banners">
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
              {editingId ? "Edit Banner" : "Add Banner"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-[11px] uppercase text-[#313E60] hover:text-[#FE0032]"
              >
                Cancel
              </button>
            )}
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">Heading *</label>
            <input
              required
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              placeholder="Autumn Tailoring Edit"
              className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">Subtitle</label>
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Season 2026 Collection"
              className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">CTA Text</label>
              <input
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
              />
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
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
              Destination URL
            </label>
            <input
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              placeholder="/men"
              className="w-full border border-[#030B18]/20 px-3 py-2 text-sm text-[#030B18]"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
              Hero Carousel Images (Up to 5)
            </label>
            <CloudinaryImageUploader
              images={carouselImages}
              onChange={(imgs) => {
                if (imgs.length > 5) {
                  toast.error("Maximum 5 carousel images allowed.");
                }
                setCarouselImages(imgs.slice(0, 5));
              }}
              folder="poplabels/banners"
              multiple
            />
            <div className="mt-2.5">
              <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
                Carousel Movement
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCarouselMode("auto")}
                  className={`py-2 px-3 text-xs uppercase tracking-[0.14em] border transition ${
                    carouselMode === "auto"
                      ? "bg-[#030B18] text-white border-[#030B18]"
                      : "bg-white text-[#030B18] border-[#030B18]/20 hover:border-[#030B18]"
                  }`}
                >
                  Automatic
                </button>
                <button
                  type="button"
                  onClick={() => setCarouselMode("manual")}
                  className={`py-2 px-3 text-xs uppercase tracking-[0.14em] border transition ${
                    carouselMode === "manual"
                      ? "bg-[#030B18] text-white border-[#030B18]"
                      : "bg-white text-[#030B18] border-[#030B18]/20 hover:border-[#030B18]"
                  }`}
                >
                  Manual
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
              Hero Background Video (Desktop &amp; Mobile)
            </label>
            <CloudinaryVideoUploader
              videoUrl={desktopVideoUrl}
              publicId={desktopVideoPublicId}
              onChange={(url, pid) => {
                setDesktopVideoUrl(url);
                setDesktopVideoPublicId(pid);
              }}
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
              Mobile Video Override (optional)
            </label>
            <CloudinaryVideoUploader
              videoUrl={mobileVideoUrl}
              publicId={mobileVideoPublicId}
              hint="Optional portrait video for mobile; falls back to desktop video if omitted"
              onChange={(url, pid) => {
                setMobileVideoUrl(url);
                setMobileVideoPublicId(pid);
              }}
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
              Desktop Image (or Video Poster)
            </label>
            <CloudinaryImageUploader
              images={desktopImg}
              onChange={setDesktopImg}
              folder="poplabels/banners"
              multiple={false}
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] mb-1 text-[#030B18]">
              Mobile Image (optional)
            </label>
            <CloudinaryImageUploader
              images={mobileImg}
              onChange={setMobileImg}
              folder="poplabels/banners"
              multiple={false}
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-[#030B18]">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="accent-[#FE0032]"
            />
            Visible on Homepage
          </label>

          <button
            type="submit"
            disabled={saving || !hasChanges}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#FE0032] text-white py-3 text-xs uppercase tracking-[0.2em] hover:bg-[#FE0032]/90 transition disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Plus className="w-3.5 h-3.5" />
            {saving ? "Saving..." : editingId ? "Update Banner" : "Create Banner"}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {banners.length === 0 ? (
            <div className="bg-white border border-[#030B18]/10 p-8 text-center text-sm text-[#313E60]">
              No banners configured yet.
            </div>
          ) : (
            banners.map((b) => (
              <div
                key={b.id}
                className="bg-white border border-[#030B18]/10 p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="relative w-28 h-16 bg-[#030B18] shrink-0 overflow-hidden">
                    {b.desktop_video_url ? (
                      <video
                        src={b.desktop_video_url}
                        muted
                        loop
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : b.desktop_image_url || b.carousel_images?.[0]?.image_url ? (
                      <Image
                        src={b.desktop_image_url || b.carousel_images![0].image_url}
                        alt={b.heading}
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div>
                    <p className="font-medium text-sm text-[#030B18] flex items-center gap-2 flex-wrap">
                      <span>{b.heading}</span>
                      {(b.carousel_images?.length || 0) > 0 && (
                        <span className="inline-flex items-center gap-1 bg-[#FE0032] text-white text-[9px] uppercase tracking-[0.16em] px-2 py-0.5">
                          Carousel ({b.carousel_images!.length}) • {b.carousel_mode === "manual" ? "Manual" : "Auto"}
                        </span>
                      )}
                      {(b.desktop_video_url || b.mobile_video_url) && (
                        <span className="inline-flex items-center gap-1 bg-[#313E60] text-white text-[9px] uppercase tracking-[0.16em] px-2 py-0.5">
                          <Film className="w-3 h-3" />
                          Video
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[#313E60]">
                      {b.destination_url} • Order {b.display_order} •{" "}
                      {b.is_visible ? "Visible" : "Hidden"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(b)}
                    className="p-2 hover:bg-[#F5EAE4] text-[#030B18]"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(b)}
                    className="p-2 hover:bg-[#FE0032]/10 text-[#FE0032]"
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
        title="Delete Banner"
        message={`Are you sure you want to delete "${deleteTarget?.heading || ""}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </AdminShell>
  );
}
