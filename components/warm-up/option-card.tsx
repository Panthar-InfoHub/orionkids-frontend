"use client";

import React, { useState } from "react";
import Image from "next/image";
import { WarmUpOption, WARM_UP_OPTION_FALLBACK_IMAGE } from "./warm-up-data";
import { HappyFace, CalmFace, SleepyFace, WorriedFace } from "./expressive-faces";

interface OptionCardProps {
  option: WarmUpOption;
  isSelected: boolean;
  onSelect: (id: string) => void;
  layout?: "grid-2" | "grid-3" | "grid-4";
  selectionMode?: "single" | "multi";
  isPendingAdvance?: boolean;
  disabled?: boolean;
}

const JAKARTA = "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif";

function renderFaceIcon(id: string) {
  const faceClass = "w-[78px] h-[78px] sm:w-[92px] sm:h-[92px] lg:w-[98px] lg:h-[98px]";
  switch (id) {
    case "happy":
      return <HappyFace className={faceClass} />;
    case "okay":
    case "calm":
      return <CalmFace className={faceClass} />;
    case "sleepy":
      return <SleepyFace className={faceClass} />;
    case "worried":
      return <WorriedFace className={faceClass} />;
    default:
      return null;
  }
}

function SelectionIndicator({
  isSelected,
  selectionMode,
}: {
  isSelected: boolean;
  selectionMode: "single" | "multi";
}) {
  if (selectionMode === "multi") {
    return (
      <div
        className={`w-[18px] h-[18px] rounded-[5px] flex items-center justify-center shrink-0 transition-all ${
          isSelected
            ? "border-2 border-[#6739B7] bg-[#6739B7] text-white"
            : "border-2 border-[#CBD5E1] bg-white"
        }`}
        aria-hidden="true"
      >
        {isSelected && (
          <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
            <path
              d="M3.5 8.5L6.5 11.5L12.5 5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
    );
  }

  return (
    <div
      className={`w-[18px] h-[18px] rounded-full flex items-center justify-center shrink-0 transition-all ${
        isSelected ? "border-2 border-[#6739B7] bg-white" : "border-2 border-[#CBD5E1] bg-white"
      }`}
      aria-hidden="true"
    >
      {isSelected && <div className="w-2 h-2 rounded-full bg-[#6739B7]" />}
    </div>
  );
}

export function OptionCard({
  option,
  isSelected,
  onSelect,
  layout = "grid-2",
  selectionMode = "single",
  isPendingAdvance = false,
  disabled = false,
}: OptionCardProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const activeBorderClass = isSelected
    ? isPendingAdvance
      ? "bg-[#EFE4FF] border-2 border-[#6739B7] ring-3 ring-[#6739B7]/20 shadow-[0_4px_14px_rgba(103,57,183,0.16)] scale-[0.99]"
      : "bg-[#F0E6FF] border-2 border-[#6739B7] shadow-[0_3px_12px_rgba(103,57,183,0.14)]"
    : "bg-[#FFFCF6] border border-[#E2E8F0] shadow-[0_2px_8px_rgba(10,29,61,0.03)] hover:border-[#94A3B8] hover:shadow-[0_4px_14px_rgba(10,29,61,0.06)]";

  const disabledClass = disabled && !isSelected ? "opacity-75 cursor-wait" : "cursor-pointer";

  if (layout === "grid-4") {
    const FaceComponent = renderFaceIcon(option.id);

    return (
      <button
        type="button"
        onClick={() => onSelect(option.id)}
        disabled={disabled}
        aria-pressed={isSelected}
        data-option-id={option.id}
        className={`relative flex flex-col items-center justify-center pt-3.5 pb-3 px-2.5 rounded-[14px] sm:rounded-[16px] transition-all duration-200 text-center select-none min-h-[126px] sm:min-h-[146px] w-full ${activeBorderClass} ${disabledClass}`}
      >
        <div className="absolute top-2.5 right-2.5">
          <SelectionIndicator isSelected={isSelected} selectionMode={selectionMode} />
        </div>

        <div className="flex items-center justify-center my-0.5 select-none">
          {FaceComponent || <span className="text-4xl">{option.icon}</span>}
        </div>

        <span
          className="text-[14px] sm:text-[15px] font-semibold text-[#0A1D3D] mt-1.5 leading-snug"
          style={{ fontFamily: JAKARTA }}
        >
          {option.label}
        </span>
      </button>
    );
  }

  if (option.image) {
    const activeSrc =
      failedSrc === option.image.src
        ? option.image.fallbackSrc || WARM_UP_OPTION_FALLBACK_IMAGE
        : option.image.src;
    const isFallback = activeSrc.endsWith(".svg");
    const isLoaded = loadedSrc === activeSrc || failedSrc === option.image.src;

    return (
      <button
        type="button"
        onClick={() => onSelect(option.id)}
        disabled={disabled}
        aria-pressed={isSelected}
        data-option-id={option.id}
        className={`relative flex flex-col items-center justify-start p-2.5 sm:p-3 rounded-[14px] sm:rounded-[16px] transition-all duration-200 text-center select-none w-full h-full ${activeBorderClass} ${disabledClass}`}
      >
        {/* Top-Right Selection Radio/Checkbox */}
        <div className="absolute top-2 right-2 z-10 rounded-full bg-white/90 p-0.5 shadow-xs">
          <SelectionIndicator isSelected={isSelected} selectionMode={selectionMode} />
        </div>

        {/* Visual Illustration / Photo */}
        <div className="relative w-[112px] h-[84px] sm:w-[136px] sm:h-[102px] lg:w-[144px] lg:h-[108px] shrink-0 rounded-[10px] sm:rounded-[12px] overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
          {!isLoaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-[#F1F5F9] via-[#E2E8F0] to-[#F8FAFC] animate-pulse"
            />
          )}

          <Image
            src={activeSrc}
            alt={option.image.alt}
            width={480}
            height={360}
            sizes="(max-width: 640px) 120px, 160px"
            unoptimized={isFallback}
            onLoad={() => setLoadedSrc(activeSrc)}
            onError={() => {
              if (failedSrc !== option.image?.src) {
                setFailedSrc(option.image?.src ?? null);
              }
            }}
            className={`w-full h-full object-cover object-center transition-opacity duration-200 select-none ${
              isLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>

        {/* Short Readable Label */}
        <span
          className="text-[13px] sm:text-[14.5px] lg:text-[15px] font-semibold text-[#0A1D3D] leading-snug mt-2 px-1 break-words"
          style={{ fontFamily: JAKARTA }}
        >
          {option.label}
        </span>
      </button>
    );
  }

  // Fallback text-plus-icon card if an option ever lacks an image asset
  return (
    <button
      type="button"
      onClick={() => onSelect(option.id)}
      disabled={disabled}
      aria-pressed={isSelected}
      data-option-id={option.id}
      className={`relative flex items-center justify-between px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-[12px] transition-all duration-200 text-left select-none w-full min-h-[52px] ${activeBorderClass} ${disabledClass}`}
    >
      <div className="flex items-center gap-2.5 sm:gap-3 pr-2 min-w-0 flex-1">
        <div
          className={`w-[38px] h-[38px] rounded-[10px] flex items-center justify-center text-[20px] shrink-0 transition-colors ${
            isSelected ? "bg-[#FD9D03] text-[#0A1D3D]" : "bg-[#EAF6FF] text-[#00668A]"
          }`}
        >
          {option.icon}
        </div>

        <span
          className="text-[14px] sm:text-[15px] font-semibold text-[#0A1D3D] leading-snug break-words min-w-0 flex-1 text-left"
          style={{ fontFamily: JAKARTA }}
        >
          {option.label}
        </span>
      </div>

      <div className="ml-2">
        <SelectionIndicator isSelected={isSelected} selectionMode={selectionMode} />
      </div>
    </button>
  );
}
