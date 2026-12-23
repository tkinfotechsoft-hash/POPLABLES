"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Star, Trash2, UploadCloud } from "lucide-react";
import { adminRequest, uploadAdminImage } from "@/lib/api";
import type { ProductImage } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  images: ProductImage[];
  onChange: (images: ProductImage[]) => void;
  folder?: "poplabels/products" | "poplabels/categories" | "poplabels/banners" | "poplabels/brand";
  multiple?: boolean;
}

export function CloudinaryImageUploader({
  images,
  onChange,
  folder = "poplabels/products",
  multiple = true,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError("");
    const files = multiple ? Array.from(fileList) : [fileList[0]];
    setUploadingCount(files.length);

    const next = [...images];
    for (let i = 0; i < files.length; i++) {
      try {
        setProgress(0);
        const res = await uploadAdminImage(files[i], folder, (pct) => setProgress(pct));
        const item: ProductImage = {
          image_url: res.image_url,
          public_id: res.public_id,
          alt_text: files[i].name.replace(/\.[^.]+$/, ""),
          is_primary: next.length === 0 && i === 0,
          display_order: next.length,
        };
        if (multiple) {
          next.push(item);
        } else {
          next.splice(0, next.length, item);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      }
    }
    onChange(next);
    setUploadingCount(0);
    setProgress(0);
  };

  const setPrimary = (idx: number) => {
    const next = images.map((img, i) => ({
      ...img,
      is_primary: i === idx,
    }));
    onChange(next);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    const [removed] = next.splice(idx, 1);
    next.splice(target, 0, removed);
    onChange(next.map((img, i) => ({ ...img, display_order: i })));
  };

  const remove = async (idx: number) => {
    const target = images[idx];
    if (target.public_id) {
      try {
        await adminRequest("/media/delete/", {
          method: "POST",
          body: JSON.stringify({ public_id: target.public_id }),
        });
      } catch {
        // continue removing from UI state
      }
    }
    const next = images.filter((_, i) => i !== idx);
    if (next.length > 0 && !next.some((img) => img.is_primary)) {
      next[0].is_primary = true;
    }
    onChange(next.map((img, i) => ({ ...img, display_order: i })));
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "border-2 border-dashed p-8 text-center cursor-pointer transition bg-[#F5EAE4]/50",
          dragging ? "border-[#030B18] bg-[#F5EAE4]" : "border-[#030B18]/20 hover:border-[#030B18]/60"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <UploadCloud className="w-7 h-7 mx-auto text-[#313E60] mb-2" />
        <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#030B18]">
          {uploadingCount > 0
            ? `Uploading to Cloudinary (${progress}%)...`
            : "Drag & drop images here, or click to browse"}
        </p>
        <p className="text-[11px] text-[#313E60] mt-1">
          JPEG, PNG, WEBP up to 10 MB • Stored securely on Cloudinary
        </p>
      </div>

      {uploadingCount > 0 && (
        <div className="w-full h-1.5 bg-[#F5EAE4] overflow-hidden">
          <div
            className="h-full bg-[#FE0032] transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {error && (
        <p className="text-xs text-[#FE0032] bg-[#FE0032]/10 border border-[#FE0032]/30 px-3 py-2">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {images.map((img, idx) => (
            <div
              key={`${img.public_id}-${idx}`}
              className={cn(
                "border bg-white p-2 space-y-2",
                img.is_primary ? "border-[#030B18]" : "border-[#030B18]/15"
              )}
            >
              <div className="relative aspect-[3/4] bg-[#F5EAE4] overflow-hidden">
                <Image
                  src={img.image_url}
                  alt={img.alt_text || "Uploaded product image"}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
                {img.is_primary && (
                  <span className="absolute top-2 left-2 bg-[#FE0032] text-white text-[9px] uppercase tracking-[0.18em] px-2 py-0.5">
                    Primary
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => setPrimary(idx)}
                  title="Set as primary image"
                  className={cn(
                    "p-1.5 text-xs hover:bg-[#F5EAE4] transition",
                    img.is_primary ? "text-[#030B18]" : "text-[#313E60]/60"
                  )}
                >
                  <Star className={cn("w-3.5 h-3.5", img.is_primary && "fill-[#030B18]")} />
                </button>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 hover:bg-[#F5EAE4] disabled:opacity-30 text-[#030B18]"
                    title="Move left"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === images.length - 1}
                    className="p-1.5 hover:bg-[#F5EAE4] disabled:opacity-30 text-[#030B18]"
                    title="Move right"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="p-1.5 text-[#FE0032] hover:bg-[#FE0032]/10 transition"
                  title="Delete image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
