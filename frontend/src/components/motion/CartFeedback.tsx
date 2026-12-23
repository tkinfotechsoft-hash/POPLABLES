"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";

export function CartFeedback({
  visible,
  label = "Added to Bag",
}: {
  visible: boolean;
  label?: string;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.span
          initial={{ opacity: 0, y: 6, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#FE0032] font-medium"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{label}</span>
        </motion.span>
      )}
    </AnimatePresence>
  );
}
