"use client";

import React from "react";
import { WarmUpOption } from "./warm-up-data";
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
  const faceClass = "w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] lg:w-[68px] lg:h-[68px]";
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
            : "border-2 border-[#D8DFE8] bg-white"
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
        isSelected ? "border-2 border-[#6739B7] bg-white" : "border-2 border-[#D8DFE8] bg-white"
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
  const activeBorderClass = isSelected
    ? isPendingAdvance
      ? "bg-[#EFE4FF] border-2 border-[#6739B7] ring-3 ring-[#6739B7]/20 shadow-[0_4px_12px_rgba(103,57,183,0.16)] scale-[0.99]"
      : "bg-[#F0E6FF] border-2 border-[#6739B7] shadow-[0_2px_10px_rgba(103,57,183,0.12)]"
    : "bg-white border border-[#E2E8F0] hover:border-[#94A3B8] hover:shadow-xs";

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
        className={`relative flex flex-col items-center justify-center pt-3 pb-2.5 px-2.5 rounded-[14px] transition-all duration-200 text-center select-none min-h-[100px] sm:min-h-[118px] w-full ${activeBorderClass} ${disabledClass}`}
      >
        <div className="absolute top-2 right-2">
          <SelectionIndicator isSelected={isSelected} selectionMode={selectionMode} />
        </div>

        <div className="flex items-center justify-center my-0.5 select-none">
          {FaceComponent || <span className="text-3xl sm:text-4xl">{option.icon}</span>}
        </div>

        <span
          className="text-[14px] sm:text-[15px] font-semibold text-[#0A1D3D] mt-1"
          style={{ fontFamily: JAKARTA }}
        >
          {option.label}
        </span>
      </button>
    );
  }

  if (layout === "grid-3") {
    return (
      <button
        type="button"
        onClick={() => onSelect(option.id)}
        disabled={disabled}
        aria-pressed={isSelected}
        data-option-id={option.id}
        className={`relative flex transition-all duration-200 select-none w-full flex-row items-center justify-between px-3 py-2.5 sm:px-3.5 min-h-[48px] rounded-[12px] lg:flex-col lg:items-center lg:justify-between lg:p-3.5 lg:min-h-[120px] lg:rounded-[14px] ${activeBorderClass} ${disabledClass}`}
      >
        <div className="hidden lg:flex w-full justify-end">
          <SelectionIndicator isSelected={isSelected} selectionMode={selectionMode} />
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 pr-2 min-w-0 flex-1 lg:flex-col lg:items-center lg:justify-center lg:gap-2 lg:pr-0 lg:my-auto">
          <div
            className={`w-[34px] h-[34px] sm:w-[36px] sm:h-[36px] lg:w-[44px] lg:h-[44px] rounded-[10px] lg:rounded-[12px] flex items-center justify-center text-[18px] lg:text-[22px] shrink-0 transition-colors ${
              isSelected ? "bg-[#FD9D03] text-[#0A1D3D]" : "bg-[#EAF6FF] text-[#00668A]"
            }`}
          >
            {option.icon}
          </div>

          <span
            className="text-[14px] sm:text-[14.5px] lg:text-[15px] font-semibold text-[#0A1D3D] leading-snug break-words min-w-0 text-left lg:text-center"
            style={{ fontFamily: JAKARTA }}
          >
            {option.label}
          </span>
        </div>

        <div className="lg:hidden ml-2">
          <SelectionIndicator isSelected={isSelected} selectionMode={selectionMode} />
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(option.id)}
      disabled={disabled}
      aria-pressed={isSelected}
      data-option-id={option.id}
      className={`relative flex items-center justify-between px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-[12px] transition-all duration-200 text-left select-none w-full min-h-[48px] sm:min-h-[52px] ${activeBorderClass} ${disabledClass}`}
    >
      <div className="flex items-center gap-2.5 sm:gap-3 pr-2 min-w-0 flex-1">
        <div
          className={`w-[34px] h-[34px] sm:w-[36px] sm:h-[36px] rounded-[10px] flex items-center justify-center text-[18px] sm:text-[20px] shrink-0 transition-colors ${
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
