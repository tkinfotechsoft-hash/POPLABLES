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
    <span className={cn("block w-full h-full relative", wrapperClassName)}>
      {!isLoaded && !isErrored && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 z-0 pointer-events-none",
            shimmerTone === "dark"
              ? "poplabelz-img-shimmer-dark"
              : "poplabelz-img-shimmer"
          )}
        />
      )}
      <Image
        ref={imgRef}
        src={src}
        alt={alt}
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
