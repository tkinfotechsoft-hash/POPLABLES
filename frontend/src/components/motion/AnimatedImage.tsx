"use client";

import { motion } from "motion/react";
import { clipRevealVariants, imageScaleVariants, VIEWPORT_ONCE } from "@/lib/motion";

export function AnimatedImage({
  mode = "scale",
  className,
  children,
}: {
  mode?: "scale" | "clip";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      variants={mode === "clip" ? clipRevealVariants : imageScaleVariants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      className={className}
    >
      {children}
    </motion.div>
  );
}
