"use client";

import React from "react";

interface StroopIntroCardProps {
  onBack: () => void;
  onPause: () => void;
  onStartGame: () => void;
  isLoading?: boolean;
}

const JAKARTA = "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif";
const LORA = "var(--font-lora), 'Lora', Georgia, serif";

export function StroopIntroCard({
  onBack,
  onPause,
  onStartGame,
  isLoading = false,
}: StroopIntroCardProps) {
  const [practiceAnswer, setPracticeAnswer] = React.useState<string | null>(null);
  const [hintVisible, setHintVisible] = React.useState(true);

  return (
    <div className="w-full md:max-w-[940px] flex-1 bg-white rounded-[18px] sm:rounded-[20px] border border-[#E2E8F0] shadow-[0_6px_24px_rgba(10,29,61,0.03)] p-4 sm:p-5 flex flex-col justify-between gap-4">
      <div className="flex flex-col justify-between gap-4">
        {/* Top Header Section */}
        <div className="flex flex-col gap-1.5">
          {/* Overline tag: YOUR FIRST GAME · 1 OF 6 */}
          <span
            className="text-[12px] font-bold tracking-[0.7px] text-[#526176] uppercase"
            style={{ fontFamily: JAKARTA }}
          >
            YOUR FIRST GAME · 1 OF 6
          </span>

          {/* Title: Stroop colour-word */}
          <h2
            className="text-[20px] sm:text-[22px] lg:text-[24px] font-bold leading-[1.24] tracking-[-0.4px] text-[#0A1D3D]"
            style={{ fontFamily: LORA }}
          >
            Stroop Colour-Word
          </h2>

          {/* Subtitle: Level 1 · Spot the ink colour */}
          <p
            className="text-[13.5px] sm:text-[14px] lg:text-[15px] leading-[1.4] text-[#526176]"
            style={{ fontFamily: JAKARTA }}
          >
            Level 1 · Spot the ink colour
          </p>
        </div>

        {/* Center: Interactive Practice Preview Box */}
        <div className="w-full rounded-[16px] bg-[#EEF6FC] border border-[#DCEBF6] p-4 sm:py-5 sm:px-6 flex flex-col items-center justify-center text-center shadow-xs">
          {/* Instruction */}
          <h3
            className="text-[14px] sm:text-[15px] font-semibold leading-[1.4] text-[#0A1D3D]"
            style={{ fontFamily: JAKARTA }}
          >
            Notice the ink colour, then tap its name.
          </h3>

          {/* Ink Colour Word: RED */}
          <div
            className="my-3.5 select-none text-[34px] sm:text-[38px] font-extrabold leading-none tracking-[1.2px]"
            style={{
              fontFamily: JAKARTA,
              color: "#E04F5F",
            }}
          >
            RED
          </div>

          {/* Interactive Option Chips */}
          <div className="flex items-center justify-center gap-4 mb-4 select-none">
            {/* Red Option Chip */}
            <button
              type="button"
              onClick={() => {
                setPracticeAnswer("Red");
                setHintVisible(false);
              }}
              className={`relative inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full border transition-all cursor-pointer select-none ${
                practiceAnswer === "Red"
                  ? "bg-emerald-50 border-emerald-500 shadow-[2px_2px_0_0_#10B981] scale-105"
                  : "bg-white hover:bg-slate-50 border-[#D8DFE8] shadow-[0_2px_4px_rgba(10,29,61,0.04)] hover:-translate-y-0.5 active:translate-y-0"
              } ${hintVisible && practiceAnswer === null ? "ring-3 ring-[#FFE066] ring-offset-2 animate-pulse" : ""}`}
            >
              <span className="w-3 h-3 rounded-full bg-[#E04F5F] shrink-0" />
              <span
                style={{
                  fontFamily: JAKARTA,
                  fontWeight: 700,
                  fontSize: "14px",
                  color: practiceAnswer === "Red" ? "#065F46" : "#0A1D3D",
                }}
              >
                Red
              </span>
              {practiceAnswer === "Red" && <span>🌟</span>}
            </button>

            {/* Blue Option Chip */}
            <button
              type="button"
              onClick={() => {
                setPracticeAnswer("Blue");
                setHintVisible(false);
              }}
              className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full border transition-all cursor-pointer select-none ${
                practiceAnswer === "Blue"
                  ? "bg-rose-50 border-rose-400 shadow-[2px_2px_0_0_#F43F5E] animate-wobble"
                  : "bg-white hover:bg-slate-50 border-[#D8DFE8] shadow-[0_2px_4px_rgba(10,29,61,0.04)] hover:-translate-y-0.5 active:translate-y-0"
              }`}
            >
              <span className="w-3 h-3 rounded-full bg-[#2563EB] shrink-0" />
              <span
                style={{
                  fontFamily: JAKARTA,
                  fontWeight: 700,
                  fontSize: "14px",
                  color: practiceAnswer === "Blue" ? "#9F1239" : "#0A1D3D",
                }}
              >
                Blue
              </span>
            </button>
          </div>

          {/* Feedback or Footnote */}
          <p
            style={{
              fontFamily: JAKARTA,
              fontWeight: 600,
              fontSize: "13px",
              lineHeight: "140%",
              color: practiceAnswer === "Red" ? "#059669" : practiceAnswer === "Blue" ? "#D97706" : "#526176",
            }}
          >
            {practiceAnswer === "Red"
              ? "🌟 Spot on! The word is RED and the ink is RED!"
              : practiceAnswer === "Blue"
              ? "🙈 Remember: Spot the ink colour!"
              : "Practice preview · Tap an answer to try."}
          </p>
        </div>

        {/* Pace Callout Banner */}
        <div className="w-full bg-[#EAF7EF] border border-[#D1F2DD] rounded-[12px] px-4 py-3 flex items-center gap-3">
          {/* Pause / Cards Symbol */}
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0A1D3D"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0"
            aria-hidden="true"
          >
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>

          <p
            className="text-[13px] sm:text-[13.5px] leading-snug"
            style={{ fontFamily: JAKARTA }}
          >
            <strong className="font-bold text-[#0A1D3D]">
              Let’s go at your pace.
            </strong>{" "}
            <span className="text-[#526176]">
              Pause whenever you need to. A grown-up can help you get started.
            </span>
          </p>
        </div>

        {/* Bottom Actions Row */}
        <div className="pt-1 flex flex-wrap items-center justify-between gap-2.5">
          {/* Back Button */}
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center justify-center gap-1.5 h-[38px] sm:h-[40px] px-3.5 sm:px-4 rounded-[10px] border border-[#0A1D3D] text-[#0A1D3D] bg-white hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer select-none text-[13px] font-semibold"
            style={{ fontFamily: JAKARTA }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#0A1D3D"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span>Back</span>
          </button>

          {/* Right Actions: Take a pause & Start Stroop */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Take a pause */}
            <button
              type="button"
              onClick={onPause}
              className="inline-flex items-center justify-center h-[38px] sm:h-[40px] px-3 sm:px-4 rounded-[10px] border border-[#D8DFE8] text-[#0A1D3D] bg-white hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer select-none font-semibold text-[13px]"
              style={{ fontFamily: JAKARTA }}
            >
              Take a pause
            </button>

            {/* Start Stroop - Level 1 */}
            <button
              type="button"
              onClick={onStartGame}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-1.5 h-[38px] sm:h-[40px] px-4 rounded-[10px] border-2 border-[#0A1D3D] bg-[#FFD028] text-[#0A1D3D] shadow-[2px_2px_0px_#0A1D3D] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer select-none disabled:opacity-75 disabled:cursor-not-allowed text-[13px] font-bold"
              style={{ fontFamily: JAKARTA }}
            >
              <span>Start Stroop · Level 1</span>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
