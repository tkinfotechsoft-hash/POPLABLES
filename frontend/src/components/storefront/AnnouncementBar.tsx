import type { StoreSettings } from "@/lib/types";

export function AnnouncementBar({ settings }: { settings: StoreSettings }) {
  if (!settings.announcement_text) return null;

  return (
    <div className="bg-[#313E60] text-[#F5EAE4] text-[11px] tracking-[0.22em] uppercase py-2.5 px-4 text-center">
      {settings.announcement_text}
    </div>
  );
}
