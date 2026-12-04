import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Navbar } from "@/components/layout/navbar";
import { PageCurtain } from "@/components/layout/page-curtain";
import { HeroSection } from "@/components/sections/hero-section";
import { ConstellationSection } from "@/components/sections/constellation-section";
import { GameAssessmentSection } from "@/components/sections/game-assessment-section";
import { ChildJourneySection } from "@/components/sections/child-journey-section";
import { InsightReportSection } from "@/components/sections/insight-report-section";
import { EverydaySupportSection } from "@/components/sections/everyday-support-section";
import { SharedUnderstandingSection } from "@/components/sections/shared-understanding-section";
import { FaqSection } from "@/components/sections/faq-section";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { CtaBannerSection } from "@/components/sections/cta-banner-section";
import { FooterSection } from "@/components/layout/footer-section";

const SITE_DESCRIPTION =
  "Playful cognitive assessment, thoughtful insights and practical next steps for kids in Classes 1–4. Where every kid is a star.";

export const metadata: Metadata = {
  title: "OrionKids | Nurturing Minds. Shaping Futures.",
  description: SITE_DESCRIPTION,
  openGraph: {
    title: "OrionKids | Nurturing Minds. Shaping Futures.",
    description: SITE_DESCRIPTION,
    siteName: "OrionKids",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "OrionKids | Nurturing Minds. Shaping Futures.",
    description: SITE_DESCRIPTION,
  },
};

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col bg-home-bg-primary text-home-text-primary selection:bg-[#FFD85E] selection:text-[#24324A]">
      <PageCurtain className="bg-home-bg-primary">
        <AnnouncementBar bg="bg-[#BFE5F2]" />
        <Navbar className="bg-[#FFFCF6] border-[#E5DCCF]" />
        <HeroSection />
        <ConstellationSection />
        <GameAssessmentSection />
        <ChildJourneySection />
        <InsightReportSection />
        <EverydaySupportSection />
        <SharedUnderstandingSection />
        <FaqSection />
        <TestimonialsSection />
        <CtaBannerSection />
      </PageCurtain>
      <FooterSection bgClassName="bg-[#EDE4D5]" dividerClassName="border-[#E5DCCF]" />
    </main>
  );
}
