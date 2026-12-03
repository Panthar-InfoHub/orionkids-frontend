"use client";

import React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Brain, Compass, BookOpenCheck, Sparkles } from "lucide-react";

const JAKARTA = "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif";
const INTER = "var(--font-inter), 'Inter', sans-serif";

export interface ResearchPillarItem {
  id: string;
  pillLabel: string;
  title: string;
  description: string;
  focusLabel: string;
  focusDetail: string;
  cardBg: string;
  iconBg: string;
  icon: "brain" | "research" | "expert";
}

export const PSYCHOLOGY_PILLARS: readonly ResearchPillarItem[] = [
  {
    id: "child-psychology",
    pillLabel: "Child Psychology",
    title: "Understanding Every Child",
    description:
      "Our approach considers individual differences in how children think, behave, process information, and develop their abilities.",
    focusLabel: "Individualized Perspective",
    focusDetail: "Strengths & learning styles without comparison",
    cardBg: "bg-[#DDF0FC]",
    iconBg: "bg-[#FFF2D9]",
    icon: "brain",
  },
  {
    id: "cognitive-research",
    pillLabel: "Cognitive Research",
    title: "Learning Through Research",
    description:
      "Insights from cognitive and developmental research help inform how we explore memory, attention, reasoning, and learning abilities.",
    focusLabel: "Developmental Science",
    focusDetail: "Memory · Attention · Reasoning · Flexibility",
    cardBg: "bg-[#E6F5EF]",
    iconBg: "bg-[#DDF0FC]",
    icon: "research",
  },
  {
    id: "expert-informed",
    pillLabel: "Expert-Informed Approach",
    title: "Guided by Expert Insights",
    description:
      "We aim to bring psychological perspectives and child-development knowledge into a more meaningful and accessible learning experience.",
    focusLabel: "Meaningful Support",
    focusDetail: "Practical clarity for parents & educators",
    cardBg: "bg-[#FFF2D9]",
    iconBg: "bg-[#E6F5EF]",
    icon: "expert",
  },
];

function PillarIcon({ icon }: { icon: ResearchPillarItem["icon"] }) {
  if (icon === "brain") {
    return <Brain className="w-5 h-5 text-[#14213D]" strokeWidth={2.2} aria-hidden="true" />;
  }
  if (icon === "research") {
    return <Compass className="w-5 h-5 text-[#14213D]" strokeWidth={2.2} aria-hidden="true" />;
  }
  return <BookOpenCheck className="w-5 h-5 text-[#14213D]" strokeWidth={2.2} aria-hidden="true" />;
}

function PsychologyCard({
  item,
  index,
  shouldReduceMotion,
}: {
  item: ResearchPillarItem;
  index: number;
  shouldReduceMotion: boolean;
}) {
  const tabletSpanClass =
    index === 2 ? "md:col-span-2 md:max-w-[460px] md:mx-auto md:w-full lg:col-span-1 lg:max-w-none" : "";

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: 0.42, delay: index * 0.08, ease: "easeOut" }
      }
      className={`h-full flex flex-col justify-between text-left ${tabletSpanClass}`}
    >
      <div
        className={`w-full h-full ${item.cardBg} rounded-[24px] border-[3.5px] sm:border-[4px] border-[#14213D] shadow-[4px_6px_0px_0px_#14213D] p-6 sm:p-8 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1`}
      >
        {/* Top Row: Category Pill + Subtle Icon Medallion */}
        <div>
          <div className="flex items-center justify-between gap-3 mb-5">
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-white rounded-full border-2 border-[#14213D] shadow-[1.5px_1.5px_0px_#14213D] text-[11px] font-extrabold uppercase tracking-wider text-[#14213D]"
              style={{ fontFamily: JAKARTA }}
            >
              <Sparkles className="w-3 h-3 text-[#14213D] shrink-0" strokeWidth={2.4} aria-hidden="true" />
              <span>{item.pillLabel}</span>
            </div>

            <div
              className={`w-10 h-10 rounded-full ${item.iconBg} border-2 border-[#14213D] shadow-[1.5px_1.5px_0px_#14213D] flex items-center justify-center shrink-0`}
              aria-hidden="true"
            >
              <PillarIcon icon={item.icon} />
            </div>
          </div>

          {/* Card Heading */}
          <h3
            className="text-[20px] sm:text-[22px] font-[800] text-[#14213D] leading-[1.25] tracking-[-0.02em] mb-3"
            style={{ fontFamily: JAKARTA }}
          >
            {item.title}
          </h3>

          {/* Card Description */}
          <p
            className="text-[14.5px] sm:text-[15px] font-medium text-[#475569] leading-[1.65]"
            style={{ fontFamily: INTER }}
          >
            {item.description}
          </p>
        </div>

        {/* Bottom Anchor Row matching reference divider hierarchy */}
        <div className="w-full border-t-2 border-[#14213D] pt-3.5 mt-6 flex flex-col gap-0.5">
          <span
            className="text-[13px] font-extrabold text-[#14213D]"
            style={{ fontFamily: JAKARTA }}
          >
            {item.focusLabel}
          </span>
          <span
            className="text-[12px] font-semibold text-[#475569] leading-snug"
            style={{ fontFamily: INTER }}
          >
            {item.focusDetail}
          </span>
        </div>
      </div>
    </motion.article>
  );
}

export function PsychologyResearchSection() {
  const shouldReduceMotion = Boolean(useReducedMotion());

  return (
    <section
      id="psychology-research-section"
      aria-labelledby="psychology-research-heading"
      className="relative w-full bg-[#EAF6FF] text-[#14213D] pt-12 sm:pt-16 lg:pt-20 pb-14 sm:pb-18 lg:pb-22 px-4 sm:px-6 lg:px-8 overflow-hidden select-none scroll-mt-16"
    >
      {/* Subtle decorative floating mascot echoing reference visual rhythm */}
      <Image
        src="/robots/robo4.png"
        alt=""
        aria-hidden="true"
        width={190}
        height={142}
        draggable={false}
        className="pointer-events-none select-none hidden sm:block absolute z-0 h-auto rotate-[16deg] opacity-90 sm:w-[115px] sm:top-6 sm:right-[4%] md:w-[145px] md:top-7 md:right-[6%] lg:w-[180px] lg:top-8 lg:right-[8%]"
      />

      <div className="relative z-10 w-full max-w-[1216px] mx-auto flex flex-col items-center">
        {/* ================= HEADER AREA ================= */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.4, ease: "easeOut" }}
          className="flex flex-col items-center text-center mb-10 sm:mb-12 max-w-[760px]"
        >
          {/* Top Pill Badge */}
          <div
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#A8E6CF] text-[#14213D] rounded-full border-2 border-[#14213D] shadow-[2px_2px_0px_0px_#14213D] mb-5 -rotate-1 hover:rotate-0 transition-transform cursor-default select-none"
            style={{
              fontFamily: JAKARTA,
              fontWeight: 800,
              fontSize: "11px",
              lineHeight: "100%",
              letterSpacing: "0.5px",
              textTransform: "uppercase",
            }}
          >
            <Brain className="w-3.5 h-3.5 text-[#14213D] shrink-0" strokeWidth={2.4} aria-hidden="true" />
            <span>PSYCHOLOGY-BACKED APPROACH</span>
          </div>

          {/* Main Heading */}
          <h2
            id="psychology-research-heading"
            className="text-[#14213D] tracking-[-1px] sm:tracking-[-1.4px] mb-4"
            style={{
              fontFamily: JAKARTA,
              fontWeight: 800,
              fontSize: "clamp(30px, 4.2vw, 46px)",
              lineHeight: "110%",
            }}
          >
            Built on Psychology.
            <br className="hidden sm:inline" /> Designed for Every Child.
          </h2>

          {/* Supporting Description */}
          <p
            className="text-[#475569] text-[15px] sm:text-[16.5px] leading-[1.65] font-medium max-w-[660px]"
            style={{ fontFamily: INTER }}
          >
            OrionKids brings together insights from child psychology, cognitive science, and
            developmental research to help understand how every child thinks, learns, and grows.
          </p>
        </motion.div>

        {/* ================= 3-CARD RESPONSIVE GRID ================= */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {PSYCHOLOGY_PILLARS.map((item, index) => (
            <PsychologyCard
              key={item.id}
              item={item}
              index={index}
              shouldReduceMotion={shouldReduceMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

