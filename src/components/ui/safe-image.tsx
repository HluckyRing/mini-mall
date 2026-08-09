"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type SafeImageProps = {
  src: string;
  alt: string;
  fill?: boolean;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

/**
 * 安全的图片组件：加载失败时显示占位 emoji，避免 next/image hostname 不匹配导致 500
 */
export function SafeImage({ src, alt, fill, className, sizes, priority }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  // src 变化时重置失败状态，避免客户端导航复用实例时旧 src 的占位残留
  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <span
        className={`absolute inset-0 flex items-center justify-center text-xl text-zinc-300 dark:text-zinc-600 select-none ${className || ""}`}
      >
        🛍️
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      className={className}
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
    />
  );
}
