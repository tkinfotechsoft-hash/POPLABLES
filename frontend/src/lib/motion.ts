import type { Transition, Variants } from "motion/react";

export const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const TIMING = {
  fast: 0.2,
  base: 0.5,
  slow: 0.75,
  stagger: 0.06,
} as const;

export const EDITORIAL_TRANSITION: Transition = {
  duration: TIMING.base,
  ease: EDITORIAL_EASE,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: "some" as const,
};

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: TIMING.base, ease: EDITORIAL_EASE },
  },
};

export const fadeDownVariants: Variants = {
  hidden: { opacity: 0, y: -16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: TIMING.base, ease: EDITORIAL_EASE },
  },
};

export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: TIMING.base, ease: EDITORIAL_EASE },
  },
};

export const slideLeftVariants: Variants = {
  hidden: { opacity: 0, x: -24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: TIMING.base, ease: EDITORIAL_EASE },
  },
};

export const slideRightVariants: Variants = {
  hidden: { opacity: 0, x: 24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: TIMING.base, ease: EDITORIAL_EASE },
  },
};

export const imageScaleVariants: Variants = {
  hidden: { opacity: 0, scale: 1.06 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: TIMING.slow, ease: EDITORIAL_EASE },
  },
};

export const clipRevealVariants: Variants = {
  hidden: { opacity: 0.4, clipPath: "inset(8% 0% 0% 0%)" },
  visible: {
    opacity: 1,
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: TIMING.slow, ease: EDITORIAL_EASE },
  },
};

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: TIMING.stagger,
      delayChildren: 0.04,
    },
  },
};
