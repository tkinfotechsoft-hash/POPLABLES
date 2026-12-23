"use client";

import { useRef, useState } from "react";
import { Film, Trash2, UploadCloud } from "lucide-react";
import { uploadAdminImage } from "@/lib/api";

interface CloudinaryVideoUploaderProps {
  videoUrl: string;
  publicId: string;
  onChange: (url: string, publicId: string) => void;
  folder?: "poplabels/banners";
  hint?: string;
}

export function CloudinaryVideoUploader({
  videoUrl,
  onChange,
  folder = "poplabels/banners",
  hint = "MP4, WEBM, MOV up to 50 MB • Auto-fits Mobile & Desktop",
}: CloudinaryVideoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setError("");
    setUploading(true);
    setProgress(0);
    try {
      const uploaded = await uploadAdminImage(file, folder, setProgress, "video");
      onChange(uploaded.image_url, uploaded.public_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Video upload failed");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-3">
      <div
        onClick={() => !uploading && inputRef.current?.click()}
        className="border border-dashed border-[#030B18]/25 bg-[#F5EAE4]/50 hover:border-[#030B18] p-4 text-center cursor-pointer transition"
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files?.[0] || null);
            e.target.value = "";
          }}
        />
        <Film className="w-5 h-5 mx-auto mb-1.5 text-[#313E60]" />
        <p className="text-xs uppercase tracking-[0.16em] text-[#030B18]">
          {uploading ? `Uploading Video (${progress}%)...` : "Click to upload hero video"}
        </p>
        <p className="text-[11px] text-[#313E60] mt-1">{hint}</p>
        {uploading && (
          <div className="mt-2.5 h-1.5 w-full bg-[#F5EAE4] overflow-hidden">
            <div
              className="h-full bg-[#FE0032] transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-[#FE0032] bg-[#FE0032]/10 border border-[#FE0032]/30 px-3 py-2">
          {error}
        </p>
      )}

      {videoUrl && (
        <div className="border border-[#030B18]/15 bg-white p-2 space-y-2">
          <div className="relative aspect-video bg-[#030B18] overflow-hidden">
            <video
              src={videoUrl}
              muted
              loop
              autoPlay
              playsInline
              controls
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#313E60]">
            <span className="inline-flex items-center gap-1 truncate">
              <UploadCloud className="w-3.5 h-3.5 text-[#FE0032] shrink-0" />
              <span className="truncate">{videoUrl}</span>
            </span>
            <button
              type="button"
              onClick={() => onChange("", "")}
              className="inline-flex items-center gap-1 text-[#FE0032] hover:underline shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
