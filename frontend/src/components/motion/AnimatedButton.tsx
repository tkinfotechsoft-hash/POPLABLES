"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnimatedButtonBaseProps {
  variant?: "primary" | "secondary" | "navy";
  magnetic?: boolean;
  confirmed?: boolean;
  confirmedLabel?: string;
  className?: string;
  children: React.ReactNode;
}

type ButtonAsButton = AnimatedButtonBaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof AnimatedButtonBaseProps> & {
    href?: undefined;
  };

type ButtonAsLink = AnimatedButtonBaseProps & {
  href: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
};

export type AnimatedButtonProps = ButtonAsButton | ButtonAsLink;

export function AnimatedButton(props: AnimatedButtonProps) {
  const {
    variant = "primary",
    magnetic = false,
    confirmed = false,
    confirmedLabel = "Added",
    className,
    children,
    ...rest
  } = props;

  const ref = useRef<HTMLDivElement>(null);
  const [canHover, setCanHover] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20 });
  const springY = useSpring(y, { stiffness: 260, damping: 20 });

  useEffect(() => {
    if (!magnetic || typeof window === "undefined") return;
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setCanHover(fine && !reduced);
  }, [magnetic]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHover || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    x.set(Math.max(-8, Math.min(8, dx)));
    y.set(Math.max(-6, Math.min(6, dy)));
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const baseStyles =
    "relative overflow-hidden inline-flex items-center justify-center gap-2.5 text-xs uppercase tracking-[0.22em] font-medium transition-all duration-300 select-none";

  const variantStyles = {
    primary:
      "bg-[#FE0032] text-white hover:-translate-y-0.5 hover:scale-[1.015] hover:shadow-[0_10px_24px_-6px_rgba(254,0,50,0.45)] active:scale-[0.97]",
    secondary:
      "group/sec border border-[#030B18] text-[#030B18] bg-transparent hover:text-[#F5EAE4] active:scale-[0.97]",
    navy:
      "bg-[#030B18] text-[#F5EAE4] hover:bg-[#313E60] hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.97]",
  }[variant];

  const innerContent = (
    <>
      {variant === "secondary" && (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[#030B18] -translate-x-full group-hover/sec:translate-x-0 transition-transform duration-300 ease-out"
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {confirmed ? (
          <>
            <Check className="w-4 h-4" />
            <span>{confirmedLabel}</span>
          </>
        ) : (
          children
        )}
      </span>
    </>
  );

  if ("href" in props && props.href) {
    return (
      <motion.div
        ref={ref}
        style={canHover ? { x: springX, y: springY } : undefined}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="inline-block"
      >
        <Link
          href={props.href}
          target={props.target}
          rel={props.rel}
          onClick={props.onClick}
          className={cn(baseStyles, variantStyles, className)}
        >
          {innerContent}
        </Link>
      </motion.div>
    );
  }

  const buttonRest = rest as Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    keyof AnimatedButtonBaseProps
  >;

  return (
    <motion.div
      ref={ref}
      style={canHover ? { x: springX, y: springY } : undefined}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(className?.includes("w-full") ? "w-full" : "inline-block")}
    >
      <button
        {...buttonRest}
        className={cn(
          baseStyles,
          variantStyles,
          "disabled:opacity-45 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none",
          className
        )}
      >
        {innerContent}
      </button>
    </motion.div>
  );
}
