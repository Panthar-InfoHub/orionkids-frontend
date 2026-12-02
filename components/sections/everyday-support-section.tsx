"use client";

import React from "react";
import Image from "next/image";
import { AnimatedDartTarget } from "./animated-dart-target";

export function EverydaySupportSection() {
  return (
    <section
      id="everyday-support-section"
      className="relative w-full bg-home-bg-primary text-home-text-primary py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-12 select-none scroll-mt-16"
    >
      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          
          {/* ================= LEFT COLUMN ================= */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-end text-left lg:pr-4 xl:pr-8">
            
            {/* Image Wrapper Container with Peeking Mascot */}
            <div className="relative w-full max-w-[540px] mt-10 sm:mt-12 lg:mt-0">
              
              {/* Peeking GIF Mascot (Consistently visible above the top border on all screen sizes) */}
              <div className="absolute -top-[70px] sm:-top-[80px] left-1/2 -translate-x-1/2 w-[84px] h-[84px] sm:w-24 sm:h-24 z-0 pointer-events-none select-none">
                <Image
                  src={encodeURI("/gif/rotating head child.webp")}
                  alt="Peeking animated mascot"
                  width={96}
                  height={96}
                  unoptimized
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Main Photo Card */}
              <div className="relative z-10 w-full aspect-[1/0.92] sm:aspect-[1/0.88] rounded-[32px] sm:rounded-[36px] overflow-hidden bg-home-bg-secondary border border-home-border-soft">
                <Image
                  src={encodeURI("/images/child with laptop.jpg")}
                  alt="Child interacting with laptop learning activity"
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 540px"
                  priority
                />

                {/* Floating Badge 1: BLAST OFF! (Top Right) */}
                <div className="absolute top-[16px] sm:top-[20px] right-3 sm:right-4 md:right-6 z-20">
                  <div
                    className="inline-flex items-center gap-1.5 px-[9px] sm:px-[10px] py-[6px] sm:py-[8px] h-[28px] sm:h-[31px] bg-[#BFE5F2] text-[#24324A] rounded-[14px] border-2 border-[#24324A] shadow-[2px_3px_0px_0px_#24324A] -rotate-[-5deg] hover:rotate-0 transition-transform cursor-pointer select-none whitespace-nowrap"
                    style={{
                      fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    <span className="text-[11px] sm:text-[12px] leading-none">👾</span>
                    <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider leading-none">
                      BLAST OFF!
                    </span>
                  </div>
                </div>

                {/* Floating Badge 2: SUPERSTAR APPROVED! (Bottom Left) */}
                <div className="absolute bottom-5 left-5 sm:bottom-6 sm:left-6 z-20">
                  <div
                    className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 bg-[#BFE5F2] text-[#24324A] rounded-full border-2 border-[#24324A] shadow-[2px_2px_0px_#24324A] hover:scale-105 active:scale-95 transition-transform cursor-pointer "
                    style={{
                      fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    <span className="text-xs">✨</span>
                    <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider">
                      SUPERSTAR APPROVED!
                    </span>
                  </div>
                </div>
              </div>

              {/* Sub-caption beneath photo */}
              <p
                className="text-[11px] sm:text-xs text-[#62666D] mt-3 font-normal text-left"
                style={{
                  fontFamily: "var(--font-inter), 'Inter', sans-serif",
                }}
              >
                Small moments of discovery. Meaningful opportunities for support.
              </p>



            </div>

          </div>

          {/* ================= RIGHT COLUMN ================= */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            
            {/* Top Pill Tag - Exact User Typography Specs */}
            <div
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#D5B6FF] text-[#0A1D3D] rounded-full border-2 border-[#0A1D3D] shadow-[2px_2px_0px_#0A1D3D] mb-4 hover:scale-105 transition-transform cursor-default select-none"
              style={{
                fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif",
                fontWeight: 800,
                fontSize: "11px",
                lineHeight: "100%",
                letterSpacing: "0.6px",
                textTransform: "uppercase",
              }}
            >
              <span className="text-[10px]">⭐</span>
              <span>SUPPORT → GROW → SHINE</span>
              <span className="text-[10px]">🚀</span>
            </div>

            {/* Main Headline with Target Icon */}
            <h2
              className="text-2xl xs:text-3xl sm:text-4xl lg:text-[46px] font-[800] text-[#24324A] leading-[1.15] tracking-[-0.5px] sm:tracking-[-1px] mb-4 flex flex-wrap items-center gap-x-2 sm:gap-x-3"
              style={{
                fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif",
              }}
            >
              <span className="inline-flex items-center gap-2 sm:gap-3">
                <span>Turn Understanding</span>
                <span className="inline-flex items-center justify-center align-middle relative w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 lg:w-[72px] lg:h-[72px] shrink-0 -my-2 overflow-visible">
                  <AnimatedDartTarget
                    className="w-full h-full"
                    interactiveReplay={true}
                  />
                </span>
              </span>
              <span>Into Everyday Support</span>
            </h2>

            {/* Subtitle Description */}
            <p
              className="text-[15px] sm:text-[16px] font-normal text-[#62666D] leading-[1.6] max-w-xl mb-7"
              style={{
                fontFamily: "var(--font-inter), 'Inter', sans-serif",
              }}
            >
              Personalized development plans connect a child&apos;s learning profile to manageable activities at school and at home.
            </p>

            {/* Support Card Container (Warm White #FFFCF6 + Soft Border #E5DCCF) */}
            <div className="w-full max-w-[560px] bg-home-bg-card rounded-[28px] sm:rounded-[32px] p-6 sm:p-8 text-left border-2 border-home-border-soft shadow-[0_10px_28px_rgba(36,50,74,0.06)]">
              
              {/* Header Row */}
              <div className="flex items-center justify-between pb-3 select-none">
                <span
                  className="text-xs sm:text-[13px] font-extrabold text-[#24324A] flex items-center gap-1.5"
                  style={{
                    fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  <span>A Next Step To Try</span>
                  <span className="text-sm">🧮</span>
                </span>
                <span
                  className="text-[11px] sm:text-xs text-[#62666D] font-normal"
                  style={{
                    fontFamily: "var(--font-inter), 'Inter', sans-serif",
                  }}
                >
                  Illustrative plan
                </span>
              </div>

              {/* Activity Headline */}
              <h3
                className="text-[18px] sm:text-[20px] font-[800] text-[#24324A] leading-snug mb-2"
                style={{
                  fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif",
                }}
              >
                Make A Story, One Step At A Time.
              </h3>

              {/* Activity Description */}
              <p
                className="text-xs sm:text-[13px] text-[#62666D] leading-relaxed mb-5 font-normal"
                style={{
                  fontFamily: "var(--font-inter), 'Inter', sans-serif",
                }}
              >
                Build on visual strengths: use picture cards to tell a short story, then invite your child to recall the sequence.
              </p>

              {/* Dual Scenario Boxes (At home & In the classroom) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4">
                
                {/* Scenario 1: At home */}
                <div className="flex flex-col">
                  <span
                    className="text-xs font-black text-[#24324A] flex items-center gap-1 mb-1"
                    style={{
                      fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    <span>🏡</span>
                    <span>At Home</span>
                  </span>
                  <p
                    className="text-[11px] sm:text-xs text-[#62666D] leading-relaxed font-normal"
                    style={{
                      fontFamily: "var(--font-inter), 'Inter', sans-serif",
                    }}
                  >
                    Start with a few cards. Let your child choose the story.
                  </p>
                </div>

                {/* Scenario 2: In the classroom */}
                <div className="flex flex-col">
                  <span
                    className="text-xs font-black text-[#24324A] flex items-center gap-1 mb-1"
                    style={{
                      fontFamily: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    <span>🏫</span>
                    <span>In The Classroom</span>
                  </span>
                  <p
                    className="text-[11px] sm:text-xs text-[#62666D] leading-relaxed font-normal"
                    style={{
                      fontFamily: "var(--font-inter), 'Inter', sans-serif",
                    }}
                  >
                    Pair spoken instructions with a simple visual sequence.
                  </p>
                </div>

              </div>

              {/* Divider Line */}
              <div className="w-full border-t border-home-border-soft pt-3.5">
                <p
                  className="text-[11px] sm:text-xs text-[#62666D] leading-relaxed font-normal"
                  style={{
                    fontFamily: "var(--font-inter), 'Inter', sans-serif",
                  }}
                >
                  Notice together: Which cues helped? What felt enjoyable? Adapt the next activity from there.
                </p>
              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
