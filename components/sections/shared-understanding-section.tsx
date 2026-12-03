"use client";

import React from "react";
import Image from "next/image";

const JAKARTA = "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif";
const INTER = "var(--font-inter), 'Inter', sans-serif";
const NAVY = "#0A1D3D";


function CornerBadge({
  emoji,
  label,
  ringColor,
  dotColor,
  outerColor,
}: {
  emoji: string;
  label: string;
  ringColor: string;
  dotColor: string;
  outerColor: string;
}) {
  return (
    <div className="absolute top-0 left-0 z-10 select-none pointer-events-none max-w-full">
      {/* White pill (drawn first so the circles sit on top of its left end) */}
      <div
        className="absolute left-[20px] xs:left-[26px] sm:left-[30px] top-[25.5px] h-[26px] sm:h-[29px] flex items-center gap-[5px] sm:gap-[7px] pl-[26px] sm:pl-[33.5px] pr-[12px] sm:pr-[17px] bg-white rounded-full border-2 whitespace-nowrap"
        style={{
          borderColor: NAVY,
          boxShadow: `0px 3px 0px 0px ${NAVY}`,
          color: NAVY,
        }}
      >
        <span className="text-[11px] sm:text-[12px] leading-none">{emoji}</span>
        <span
          className="text-[11px] xs:text-[13px] sm:text-[15px] font-extrabold uppercase tracking-wider leading-none"
          style={{ fontFamily: JAKARTA }}
        >
          {label}
        </span>
      </div>

      {/* Outer circle Ø104 */}
      <div
        className="absolute left-[-38.5px] top-[-30.5px] w-[104px] h-[104px] rounded-full border-2 flex items-center justify-center"
        style={{ backgroundColor: outerColor, borderColor: NAVY }}
      >
        {/* Middle ring Ø86 */}
        <div
          className="w-[86px] h-[86px] rounded-full border-2 flex items-center justify-center"
          style={{ backgroundColor: ringColor, borderColor: NAVY }}
        >
          {/* Inner dot Ø64 */}
          <div
            className="w-[64px] h-[64px] rounded-full border-2"
            style={{ backgroundColor: dotColor, borderColor: NAVY }}
          />
        </div>
      </div>
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="text-[#4B5563] text-base leading-[1.6] shrink-0">•</span>
      <span>{children}</span>
    </li>
  );
}

export function SharedUnderstandingSection() {
  return (
    <section
      id="shared-understanding-section"
      className="relative w-full bg-home-bg-secondary text-home-text-primary pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-12 lg:pb-16 px-4 sm:px-6 lg:px-8 select-none scroll-mt-16"
    >
      {/* Robot Mascot Anchored Directly on the Section Border (Half in Everyday Support, Half in Shared Understanding) */}
      <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none select-none">
        <div className="w-full max-w-[1224px] mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div
            className="absolute -translate-y-1/2 left-4 sm:left-6 lg:left-8 -ml-1 sm:-ml-3 lg:-ml-[29px]
                       w-[110px] h-[110px] sm:w-[145px] sm:h-[145px] lg:w-[184px] lg:h-[184px]"
          >
            {/* Automatic 3.0s Flight Surge + 0.8s Resting Hold Container */}
            <div className="relative w-full h-full animate-rocket-flight">
              {/* Cyan Thruster Engine Plasma Glow behind the flame */}
              <div
                className="absolute pointer-events-none rounded-full animate-rocket-engine"
                style={{
                  left: "14%",
                  top: "72%",
                  width: "28%",
                  height: "28%",
                  background:
                    "radial-gradient(circle, rgba(56, 189, 248, 0.85) 0%, rgba(6, 182, 212, 0.45) 45%, rgba(14, 165, 233, 0) 75%)",
                  filter: "blur(6px)",
                }}
              />

              {/* Trailing Stardust / Energy Particles */}
              <span
                className="absolute pointer-events-none rounded-full bg-cyan-300 animate-rocket-spark-1"
                style={{
                  left: "18%",
                  top: "76%",
                  width: "5px",
                  height: "5px",
                  boxShadow: "0 0 6px #38bdf8",
                }}
              />
              <span
                className="absolute pointer-events-none rounded-full bg-[#A5F3FC] animate-rocket-spark-2"
                style={{
                  left: "14%",
                  top: "80%",
                  width: "4px",
                  height: "4px",
                  boxShadow: "0 0 5px #67e8f9",
                }}
              />
              <span
                className="absolute pointer-events-none rounded-full bg-white animate-rocket-spark-3"
                style={{
                  left: "16%",
                  top: "78%",
                  width: "3px",
                  height: "3px",
                  boxShadow: "0 0 5px #ffffff",
                }}
              />

              {/* Robot Mascot Image */}
              <Image
                src="/robots/robo3.png"
                alt="OrionKids rocket robot mascot"
                width={184}
                height={184}
                className="relative z-10 w-full h-full object-contain drop-shadow-[0_12px_24px_rgba(10,29,61,0.18)]"
                priority
              />
            </div>
          </div>
        </div>
      </div>

      {/* Soft ambient corner glows matching warm sand theme */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
        <div className="absolute -top-24 -right-24 w-[460px] h-[360px] rounded-full bg-[#FFFCF6] blur-3xl opacity-75" />
        <div className="absolute -bottom-24 -left-24 w-[460px] h-[360px] rounded-full bg-[#FFFCF6] blur-3xl opacity-75" />
      </div>

      <div className="relative z-10 w-full max-w-[1224px] mx-auto flex flex-col gap-6 lg:gap-8">
        {/* ================= HEADER ROW ================= */}
        <div className="flex flex-col gap-2.5 sm:gap-3 text-left w-full pt-1 sm:pt-2">
          <span
            className="text-[11px] sm:text-xs font-black tracking-[1.2px] uppercase text-[#24324A]/80"
            style={{ fontFamily: JAKARTA, lineHeight: "100%" }}
          >
            SCHOOL AND FAMILY PATHWAYS
          </span>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2
              className="text-2xl sm:text-3xl lg:text-[38px] font-[800] text-[#24324A] tracking-[-0.8px] flex items-center gap-2.5"
              style={{ fontFamily: JAKARTA, lineHeight: "115%" }}
            >
              <span>One Child, A Shared Understanding</span>
              <span className="text-2xl lg:text-3xl">🤝</span>
            </h2>

            <div
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#FFFCF6] text-[#24324A] rounded-full border-2 border-[#24324A] shadow-[2px_2px_0px_0px_#24324A] hover:scale-105 transition-transform cursor-default whitespace-nowrap self-start sm:self-auto"
              style={{
                fontFamily: JAKARTA,
                fontWeight: 800,
                fontSize: "11px",
                lineHeight: "100%",
                letterSpacing: "0.6px",
                textTransform: "uppercase",
              }}
            >
              <span>BETTER TOGETHER</span>
            </div>
          </div>
        </div>

        {/* ================= DUAL CARDS ROW ================= */}
        <div className="flex flex-col lg:flex-row items-stretch justify-center gap-6 lg:gap-[24px]">
          {/* ================= CARD 1: FOR SCHOOLS & EDUCATORS ================= */}
          {/* Figma: 600 wide, radius 24, border 2, padding 20, fill #E8F9F0 */}
          <div className="relative overflow-hidden w-full lg:w-[600px] bg-[#E8F9F0] rounded-[24px] border-2 border-[#0A1D3D] shadow-[5px_6px_0px_0px_#0A1D3D] p-5 pt-[70px] sm:pt-[74px] pb-5 flex flex-col justify-between gap-6 text-left transition-transform hover:-translate-y-0.5">
            <CornerBadge
              emoji="🎒"
              label="FOR SCHOOLS & EDUCATORS"
              ringColor="#D8F3FF"
              dotColor="#FF8CC7"
              outerColor="#E8F9F0"
            />

            <div className="flex flex-col gap-3">
              <h3
                className="text-[#0A1D3D] tracking-tight"
                style={{
                  fontFamily: JAKARTA,
                  fontWeight: 800,
                  fontSize: "clamp(22px, 5vw, 28px)",
                  lineHeight: "115%",
                }}
              >
                For Schools &amp; Educators
              </h3>

              <ul
                className="flex flex-col gap-2 text-[#4B5563] list-none pl-0 m-0"
                style={{
                  fontFamily: INTER,
                  fontWeight: 400,
                  fontSize: "16px",
                  lineHeight: "160%",
                }}
              >
                <Bullet>
                  Structured assessments allow teachers to identify each student&apos;s needs, enabling tailored support. This fosters better learning for everyone and helps teachers detect challenges early!
                </Bullet>
              </ul>
            </div>

            <div className="flex flex-col items-start gap-3">
              <span
                className="text-[13px] font-medium text-[#374151]"
                style={{ fontFamily: INTER }}
              >
                Understand Learners · Plan Support · Follow Progress
              </span>

              <button
                type="button"
                className="inline-flex items-center gap-1.5 h-[30px] px-3 bg-white text-[#0A1D3D] text-[13px] font-bold rounded-full border-2 border-[#0A1D3D] hover:scale-105 active:scale-95 transition-transform cursor-pointer self-start shrink-0 whitespace-nowrap"
                style={{ fontFamily: JAKARTA }}
              >
                <span>Explore OrionKids For Schools</span>
                <span className="text-xs">→</span>
              </button>
            </div>
          </div>

          {/* ================= CARD 2: FOR PARENTS ================= */}
          <div className="relative overflow-hidden w-full lg:w-[600px] bg-[#F0E6FF] rounded-[24px] border-2 border-[#0A1D3D] shadow-[5px_6px_0px_0px_#0A1D3D] p-5 pt-[70px] sm:pt-[74px] pb-5 flex flex-col justify-between gap-6 text-left transition-transform hover:-translate-y-0.5">
            <CornerBadge
              emoji="✨"
              label="FOR PARENTS & FAMILIES"
              ringColor="#FF8CC7"
              dotColor="#EAF7EF"
              outerColor="#D8F3FF"
            />

            <div className="flex flex-col gap-3">
              <h3
                className="text-[#0A1D3D] tracking-tight"
                style={{
                  fontFamily: JAKARTA,
                  fontWeight: 800,
                  fontSize: "clamp(22px, 5vw, 28px)",
                  lineHeight: "115%",
                }}
              >
                For Parents
              </h3>

              <ul
                className="flex flex-col gap-2 text-[#4B5563] list-none pl-0 m-0"
                style={{
                  fontFamily: INTER,
                  fontWeight: 400,
                  fontSize: "16px",
                  lineHeight: "160%",
                }}
              >
                <Bullet>Encourage curiosity by asking open-ended questions during playtime.</Bullet>
                <Bullet>Celebrate small achievements to boost your child&apos;s confidence.</Bullet>
              </ul>
            </div>

            <div className="flex flex-col items-start gap-3">
              <span
                className="text-[13px] font-medium text-[#374151]"
                style={{ fontFamily: INTER }}
              >
                Recognize Strengths · Find Next Steps · Grow Together
              </span>

              <button
                type="button"
                className="inline-flex items-center gap-1.5 h-[30px] px-3 bg-white text-[#0A1D3D] text-[13px] font-bold rounded-full border-2 border-[#0A1D3D] hover:scale-105 active:scale-95 transition-transform cursor-pointer self-start shrink-0 whitespace-nowrap"
                style={{ fontFamily: JAKARTA }}
              >
                <span>Explore OrionKids For Parents</span>
                <span className="text-xs">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
