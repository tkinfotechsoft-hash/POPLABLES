"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function RouteProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (
        !href ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("#") ||
        target.getAttribute("target") === "_blank"
      ) {
        return;
      }
      const currentUrl = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;
      if (href !== currentUrl) {
        setLoading(true);
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [pathname, searchParams]);

  if (!loading) return null;

  return (
    <div className="fixed top-0 inset-x-0 z-50 h-0.5 bg-[#030B18]/20 overflow-hidden pointer-events-none">
      <div className="h-full bg-[#FE0032] w-1/2 animate-[poplabelsBar_1s_ease-in-out_infinite]" />
    </div>
  );
}

export function PageLoaderBar() {
  return (
    <Suspense fallback={null}>
      <RouteProgressInner />
    </Suspense>
  );
}

export function FullPageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="min-h-[70vh] w-full flex flex-col items-center justify-center bg-[#F5EAE4] px-6 py-20">
      <div className="space-y-4 text-center">
        <p className="font-serif text-2xl sm:text-3xl tracking-[0.28em] uppercase text-[#030B18] animate-pulse">
          POPLABELS
        </p>
        <div className="w-36 h-0.5 bg-[#030B18]/15 mx-auto overflow-hidden">
          <div className="h-full bg-[#FE0032] w-1/2 animate-[poplabelsBar_1.1s_ease-in-out_infinite]" />
        </div>
        <p className="text-[10px] uppercase tracking-[0.26em] text-[#313E60]">
          {label}
        </p>
      </div>
    </div>
  );
}
