"use client";

import { motion } from "motion/react";
import { EDITORIAL_EASE, VIEWPORT_ONCE } from "@/lib/motion";

export function SectionReveal({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.section>
  );
}
