"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface StorefrontImageProps extends Omit<ImageProps, "onLoad" | "onError"> {
  shimmerTone?: "light" | "dark";
  wrapperClassName?: string;
}

export function StorefrontImage({
  src,
  alt,
  className,
  shimmerTone = "light",
  wrapperClassName,
  priority,
  fill,
  ...props
}: StorefrontImageProps) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const srcKey = typeof src === "string" ? src : JSON.stringify(src);
  const isLoaded = loadedSrc === srcKey;
  const isErrored = erroredSrc === srcKey;

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoadedSrc(srcKey);
    }
  }, [srcKey]);

  return (
    <span
      className={cn(
        fill ? "block absolute inset-0" : "block w-full h-full relative",
        wrapperClassName
      )}
    >
      {!isLoaded && !isErrored && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 z-0 pointer-events-none flex items-center justify-center",
            shimmerTone === "dark"
              ? "poplabelz-img-shimmer-dark"
              : "poplabelz-img-shimmer"
          )}
        >
          <span
            className={cn(
              "w-10 h-[2px] overflow-hidden",
              shimmerTone === "dark" ? "bg-white/15" : "bg-[#030B18]/15"
            )}
          >
            <span className="block h-full w-1/2 bg-[#FE0032]/80 animate-[poplabelsBar_1.1s_ease-in-out_infinite]" />
          </span>
        </span>
      )}
      <Image
        ref={imgRef}
        src={src}
        alt={alt}
        fill={fill}
        priority={priority}
        decoding={priority ? "sync" : "async"}
        onLoad={() => setLoadedSrc(srcKey)}
        onError={() => setErroredSrc(srcKey)}
        className={cn(
          "transition-opacity duration-500 ease-out motion-reduce:transition-none",
          isLoaded ? "opacity-100" : "opacity-0",
          className
        )}
        {...props}
      />
    </span>
  );
}
