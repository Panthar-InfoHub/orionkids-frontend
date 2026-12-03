"use client";

import React, { useState } from "react";
import { WARM_UP_DEFAULT_FALLBACK_GRAPHIC, type WarmUpGraphic } from "@/lib/utils/warm-up-progression";

interface WarmUpQuestionGraphicProps {
  graphic: WarmUpGraphic;
  stepNumber: number;
  totalSteps: number;
}

export function WarmUpQuestionGraphic({
  graphic,
  stepNumber,
  totalSteps,
}: WarmUpQuestionGraphicProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const activeSrc =
    failedSrc === graphic.src
      ? graphic.fallbackSrc || WARM_UP_DEFAULT_FALLBACK_GRAPHIC
      : graphic.src;
  const isLoaded = loadedSrc === activeSrc || failedSrc === graphic.src;

  return (
    <figure className="w-full max-w-[260px] sm:max-w-[280px] lg:max-w-[330px] xl:max-w-[340px] mx-auto lg:mx-0 shrink-0 flex flex-col gap-1">
      <div className="relative w-full aspect-[3/2] max-h-[174px] sm:max-h-[186px] lg:max-h-[216px] rounded-[14px] sm:rounded-[16px] overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] shadow-[0_3px_12px_rgba(10,29,61,0.05)]">
        {!isLoaded && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#F1F5F9] via-[#E2E8F0] to-[#F8FAFC] animate-pulse"
          />
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeSrc}
          alt={graphic.alt}
          loading="eager"
          decoding="async"
          onLoad={() => setLoadedSrc(activeSrc)}
          onError={() => {
            if (failedSrc !== graphic.src) {
              setFailedSrc(graphic.src);
            }
          }}
          className={`w-full h-full object-contain object-center transition-opacity duration-300 select-none ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        />

        <span className="sr-only">
          Illustration for warm-up step {stepNumber} of {totalSteps}: {graphic.alt}
        </span>
      </div>

      {graphic.caption && (
        <figcaption className="text-[12px] font-normal text-[#526176] leading-snug text-center lg:text-left px-0.5">
          {graphic.caption}
        </figcaption>
      )}
    </figure>
  );
}
