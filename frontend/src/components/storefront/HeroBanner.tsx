"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { StorefrontImage } from "./StorefrontImage";
import { ArrowRight } from "lucide-react";
import { EDITORIAL_EASE } from "@/lib/motion";
import type { Banner } from "@/lib/types";
import { optimizeCloudinaryUrl } from "@/lib/utils";
import { AnimatedButton } from "../motion/AnimatedButton";

export function HeroBanner({ banners }: { banners: Banner[] }) {
  const hero = banners[0];
  const containerRef = useRef<HTMLElement>(null);
  const [enableParallax, setEnableParallax] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isDesktop = window.matchMedia("(min-width: 768px) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnableParallax(isDesktop && !reduced);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  if (!hero) {
    return (
      <section className="relative bg-[#F5EAE4] min-h-[72vh] flex items-center justify-center px-6 py-24 text-center border-b border-[#030B18]/10 overflow-hidden">
        <div className="max-w-2xl space-y-6">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            className="text-[11px] uppercase tracking-[0.3em] text-[#313E60]"
          >
            POPLABELZ Atelier
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: EDITORIAL_EASE }}
            className="font-serif text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-[#030B18]"
          >
            Minimalist Luxury, Tailored for Now.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease: EDITORIAL_EASE }}
            className="text-sm sm:text-base text-[#313E60] max-w-lg mx-auto leading-relaxed"
          >
            Explore our men&apos;s collection. Order seamlessly through our WhatsApp personal concierge.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28, ease: EDITORIAL_EASE }}
            className="flex flex-wrap items-center justify-center gap-4 pt-2"
          >
            <AnimatedButton href="/men" variant="primary" magnetic className="px-8 py-3.5">
              <span>Shop Men</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </AnimatedButton>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      className="relative w-full h-[76vh] md:h-[85vh] bg-[#030B18] overflow-hidden"
    >
      <motion.div
        initial={{ scale: 1.06, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
        style={enableParallax ? { y: imageY } : undefined}
        className="absolute inset-0"
      >
        {/* Desktop Media (Video preferred, else Image) */}
        {hero.desktop_video_url ? (
          <video
            src={hero.desktop_video_url}
            poster={hero.desktop_image_url ? optimizeCloudinaryUrl(hero.desktop_image_url, 1400) : undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="hidden md:block w-full h-full object-cover"
          />
        ) : hero.desktop_image_url ? (
          <StorefrontImage
            src={optimizeCloudinaryUrl(hero.desktop_image_url, 1400)}
            alt={hero.heading}
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            shimmerTone="dark"
            wrapperClassName="hidden md:block"
            className="object-cover"
          />
        ) : null}

        {/* Mobile Media (Mobile Video -> Desktop Video -> Mobile Image -> Desktop Image) */}
        {hero.mobile_video_url || hero.desktop_video_url ? (
          <video
            src={hero.mobile_video_url || hero.desktop_video_url}
            poster={
              hero.mobile_image_url
                ? optimizeCloudinaryUrl(hero.mobile_image_url, 800)
                : hero.desktop_image_url
                ? optimizeCloudinaryUrl(hero.desktop_image_url, 800)
                : undefined
            }
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="md:hidden w-full h-full object-cover"
          />
        ) : hero.mobile_image_url || hero.desktop_image_url ? (
          <StorefrontImage
            src={optimizeCloudinaryUrl(hero.mobile_image_url || hero.desktop_image_url, 800)}
            alt={hero.heading}
            fill
            loading="eager"
            sizes="100vw"
            shimmerTone="dark"
            wrapperClassName="md:hidden"
            className="object-cover"
          />
        ) : null}
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-t from-[#030B18]/80 via-[#030B18]/30 to-transparent" />

      <div className="relative z-10 h-full max-w-[1440px] mx-auto px-6 sm:px-10 pb-14 md:pb-20 flex flex-col justify-end">
        <div className="max-w-xl space-y-4 text-[#F5EAE4]">
          {hero.subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: EDITORIAL_EASE }}
              className="text-xs uppercase tracking-[0.28em] text-[#F5EAE4]/90"
            >
              {hero.subtitle}
            </motion.p>
          )}
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: EDITORIAL_EASE }}
            className="font-serif text-4xl sm:text-6xl font-normal tracking-tight leading-[1.05] text-white"
          >
            {hero.heading}
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.3, ease: EDITORIAL_EASE }}
            className="pt-2"
          >
            <AnimatedButton
              href={hero.destination_url || "/new-arrivals"}
              variant="primary"
              magnetic
              className="px-7 py-3.5"
            >
              <span>{hero.cta_text || "Explore Collection"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </AnimatedButton>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
