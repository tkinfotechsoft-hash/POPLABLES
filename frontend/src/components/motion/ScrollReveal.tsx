"use client";

import { motion } from "motion/react";
import {
  clipRevealVariants,
  EDITORIAL_EASE,
  fadeDownVariants,
  fadeInVariants,
  fadeUpVariants,
  imageScaleVariants,
  slideLeftVariants,
  slideRightVariants,
  TIMING,
  VIEWPORT_ONCE,
} from "@/lib/motion";

type RevealVariant =
  | "fadeUp"
  | "fadeDown"
  | "fadeIn"
  | "slideLeft"
  | "slideRight"
  | "imageScale"
  | "clipReveal";

const VARIANT_MAP = {
  fadeUp: fadeUpVariants,
  fadeDown: fadeDownVariants,
  fadeIn: fadeInVariants,
  slideLeft: slideLeftVariants,
  slideRight: slideRightVariants,
  imageScale: imageScaleVariants,
  clipReveal: clipRevealVariants,
};

export function ScrollReveal({
  variant = "fadeUp",
  delay = 0,
  className,
  children,
}: {
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      variants={VARIANT_MAP[variant]}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      transition={
        delay
          ? { duration: TIMING.base, ease: EDITORIAL_EASE, delay }
          : undefined
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}
