"use client";

import React from "react";

interface WarmUpSidebarProps {
  tag?: string;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  bottomCardTitle?: string;
  bottomCardBody?: string;
  plainBottomNote?: React.ReactNode;
}

const JAKARTA = "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif";

function SmilingStarIllustration() {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-[54px] h-[54px] md:w-[106px] md:h-[106px] lg:w-[122px] lg:h-[122px] select-none"
      aria-hidden="true"
    >
      <path
        d="M80 14L98.5 53.5L142 59.5L110.5 89.5L118 133L80 112.5L42 133L49.5 89.5L18 59.5L61.5 53.5L80 14Z"
        fill="#FD9D03"
        stroke="#0A1D3D"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="68" cy="80" r="3.2" fill="#0A1D3D" />
      <circle cx="92" cy="80" r="3.2" fill="#0A1D3D" />
      <path
        d="M72 90C74.5 98 85.5 98 88 90"
        stroke="#0A1D3D"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function WarmUpSidebar({
  tag = "THINGS YOU ENJOY",
  title = (
    <>
      Let’s Get To
      <br />
      Know You.
    </>
  ),
  subtitle = "There are no right or wrong answers. Just tell us what feels like you.",
  bottomCardTitle = "Take your time.",
  bottomCardBody = "You can ask a grown-up to read the question with you.",
  plainBottomNote,
}: WarmUpSidebarProps) {
  return (
    <aside className="w-full md:w-[232px] lg:w-[254px] shrink-0 flex flex-col items-start gap-2.5 md:gap-3 pt-0 md:pt-1 select-none">
      {/* Compact horizontal banner on mobile (< md), clean column on tablet/desktop */}
      <div className="w-full flex flex-row md:flex-col items-center md:items-start justify-between gap-3">
        <div className="flex flex-col items-start gap-1.5 min-w-0 flex-1">
          <span
            className="inline-flex items-center px-2.5 py-0.5 rounded-full uppercase text-[11px] font-bold tracking-[0.6px] text-[#10345B]"
            style={{
              backgroundColor: "#EAF7EF",
              fontFamily: JAKARTA,
            }}
          >
            {tag}
          </span>

          <h1
            className="text-[19px] sm:text-[21px] md:text-[23px] lg:text-[25px] font-bold leading-[1.18] tracking-[-0.4px] text-[#0A1D3D]"
            style={{ fontFamily: JAKARTA }}
          >
            {title}
          </h1>

          <p
            className="text-[13px] md:text-[13.5px] lg:text-[14px] leading-[1.45] text-[#526176] max-w-[260px]"
            style={{ fontFamily: JAKARTA }}
          >
            {subtitle}
          </p>
        </div>

        {/* Mascot Illustration: compact 68px badge on mobile, balanced 120–136px circle on tablet/desktop */}
        <div className="w-[74px] h-[74px] md:w-[138px] md:h-[130px] lg:w-[152px] lg:h-[144px] shrink-0 flex items-center justify-center relative md:my-0.5">
          <span
            className="hidden md:inline absolute left-0 top-5 text-[14px] select-none"
            style={{ color: "#FD9D03" }}
            aria-hidden="true"
          >
            ✦
          </span>

          <span
            className="hidden md:block absolute right-1 bottom-4 w-2 h-2 rounded-full select-none"
            style={{ backgroundColor: "#FD9D03" }}
            aria-hidden="true"
          />

          <div className="w-[66px] h-[66px] md:w-[120px] md:h-[120px] lg:w-[136px] lg:h-[136px] rounded-full bg-[#E6F4FF] flex items-center justify-center relative shadow-sm">
            <SmilingStarIllustration />
          </div>
        </div>
      </div>

      {/* Bottom reassurance note */}
      {plainBottomNote ? (
        <p
          className="w-full text-[12px] leading-[1.45] text-[#526176]"
          style={{ fontFamily: JAKARTA }}
        >
          {plainBottomNote}
        </p>
      ) : (
        <div
          className="w-full rounded-[12px] px-3 py-2 md:p-3 flex flex-col gap-0.5"
          style={{ backgroundColor: "#EAF7EF" }}
        >
          <h4
            className="text-[12.5px] md:text-[13px] font-bold text-[#0A1D3D] leading-snug"
            style={{ fontFamily: JAKARTA }}
          >
            {bottomCardTitle}
          </h4>

          <p
            className="text-[12px] leading-[1.4] text-[#526176]"
            style={{ fontFamily: JAKARTA }}
          >
            {bottomCardBody}
          </p>
        </div>
      )}
    </aside>
  );
}
