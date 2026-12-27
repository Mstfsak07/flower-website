"use client";

import Image from "next/image";
import { useState } from "react";

export function FlowerImage({ src, alt, sizes, prominent=false }: { src: string; alt: string; sizes: string; prominent?:boolean }) {
  const [error, setError] = useState(0);
  const [source,setSource] = useState<string>();
  async function retry() {
    if (error || !src.startsWith("/riva-catalog/hd/")) return setError(n=>n+1);
    try {
      const {default:sources} = await import("../../../tools/flower-catalog/sources.json");
      setSource(sources.find(row => src.endsWith("/" + row.code + "." + row.images[0].split(".").pop()))?.images[0]);
    } finally { setError(1); }
  }
  const fallback = source?.replace("/S/", error === 1 ? "/XL/" : error === 2 ? "/L/" : "/S/");
  if (error > 3 || (error && !fallback)) return <span role="img" aria-label={alt} className="absolute inset-0 grid place-items-center px-3 text-center font-noto-serif text-[#7d211d]">{alt}</span>;
  return <Image alt={alt} fill quality={90} sizes={sizes} src={error && fallback ? fallback : src}
    unoptimized={error > 0 || src.startsWith("/api/flower-photo/")} referrerPolicy="no-referrer" onError={retry} loading={prominent ? "eager" : "lazy"} fetchPriority={prominent ? "high" : "auto"}
    className="object-cover object-center transition-transform duration-500 motion-safe:group-hover:scale-[1.035]" />;
}

