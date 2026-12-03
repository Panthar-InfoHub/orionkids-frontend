"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

interface WarmUpHeaderProps {
  currentStep: number;
  totalSteps: number;
  isLastStep?: boolean;
  isCompleted?: boolean;
}

const JAKARTA = "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif";

export function WarmUpHeader({ currentStep, totalSteps, isCompleted = false }: WarmUpHeaderProps) {
  return (
    <header className="w-full">
      {/* 1. Topmost accent line: bg #FF8CC7, height 4px */}
      <div className="w-full h-[4px] bg-[#FF8CC7]" />

      {/* 2. Main Navigation Bar */}
      <div className="w-full bg-[#FFFFFF] border-b border-[#D8DFE8]">
        <div className="max-w-[1320px] w-full mx-auto h-[52px] sm:h-[60px] lg:h-[64px] px-4 sm:px-6 lg:px-8 xl:px-14 flex items-center gap-4 sm:gap-6">
          <Link href="/" className="flex items-center shrink-0" aria-label="OrionKids Home">
            <Image
              src="/svg/Logo.svg"
              alt="OrionKids Logo"
              width={115}
              height={61}
              priority
              className="w-[92px] sm:w-[108px] lg:w-[118px] h-auto object-contain shrink-0"
            />
          </Link>

          <span
            className="inline-flex items-center justify-center px-2.5 py-1 rounded-[100px] text-[#0A1D3D] whitespace-nowrap shrink-0 select-none text-[9.5px] font-bold tracking-[0.5px] uppercase"
            style={{
              backgroundColor: "#EAF7EF",
              fontFamily: JAKARTA,
            }}
          >
            A WORLD OF POTENTIAL
          </span>
        </div>
      </div>

      {/* 3. Sub-header: Compact Breadcrumb & Progress Stepper */}
      <div className="w-full bg-[#F0F6FA] pt-2 pb-1.5">
        <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-14 flex flex-col gap-1.5 sm:gap-2">
          {/* Top Row: Breadcrumbs on Left, Step Indicator on Right */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Breadcrumb Steps */}
            <div className="flex items-center gap-1.5 text-[12px]" style={{ fontFamily: JAKARTA }}>
              <span className="font-normal text-[#526176]">
                Profile ready
              </span>

              <span className="text-[#526176] select-none">›</span>

              <span
                className={isCompleted ? "font-normal text-[#526176]" : "font-bold text-[#0A1D3D]"}
              >
                Your warm-up
              </span>

              <span className="text-[#526176] select-none">›</span>

              <span
                className={isCompleted ? "font-bold text-[#0A1D3D]" : "font-normal text-[#526176]"}
              >
                Stroop colour-word
              </span>
            </div>

            {/* Right step indicator: 12–13px compact text */}
            <div
              className="text-[12px] sm:text-[13px] font-semibold text-[#0A1D3D]"
              style={{ fontFamily: JAKARTA }}
            >
              {isCompleted
                ? `Warm-up complete · ${totalSteps} of ${totalSteps}`
                : `Warm-up • ${currentStep + 1} of ${totalSteps}`}
            </div>
          </div>

          {/* 6-Segment Progress Bar */}
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2 w-full">
            {Array.from({ length: totalSteps }).map((_, idx) => {
              const isCompletedOrActive = isCompleted || idx <= currentStep;
              return (
                <div
                  key={idx}
                  className="h-[5px] rounded-full transition-all duration-300"
                  style={{
                    backgroundColor: isCompletedOrActive ? "#FFD54F" : "#E2E8F0",
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
