import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const { PSYCHOLOGY_PILLARS } = (await import(
  pathToFileURL(path.resolve(process.cwd(), "components/our-approach/psychology-research-section.tsx")).href
).catch(() => ({ PSYCHOLOGY_PILLARS: null }))) as {
  PSYCHOLOGY_PILLARS: Array<{
    id: string;
    pillLabel: string;
    title: string;
    description: string;
    cardBg: string;
  }> | null;
};

describe("OrionKids — Psychology Research & Trust Section Suite", () => {
  it("1. Our Approach page replaces ApproachCtaSection with PsychologyResearchSection", () => {
    const pagePath = path.resolve(process.cwd(), "app/our-approach/page.tsx");
    const pageContent = fs.readFileSync(pagePath, "utf-8");

    assert.ok(
      pageContent.includes("PsychologyResearchSection"),
      "/our-approach page must render PsychologyResearchSection"
    );
    assert.ok(
      !pageContent.includes("ApproachCtaSection"),
      "/our-approach page must no longer reference ApproachCtaSection"
    );
    assert.equal(
      fs.existsSync(path.resolve(process.cwd(), "components/our-approach/approach-cta-section.tsx")),
      false,
      "Legacy yellow CTA component file should be removed"
    );
  });

  it("2. Section uses exact required copy, pastel card colors, and no fabricated endorsements", () => {
    const compPath = path.resolve(
      process.cwd(),
      "components/our-approach/psychology-research-section.tsx"
    );
    const content = fs.readFileSync(compPath, "utf-8");

    assert.ok(content.includes("PSYCHOLOGY-BACKED APPROACH"));
    assert.ok(content.includes("Built on Psychology."));
    assert.ok(content.includes("Designed for Every Child."));
    assert.ok(
      content.includes(
        "OrionKids brings together insights from child psychology, cognitive science"
      )
    );

    assert.ok(content.includes("Understanding Every Child"));
    assert.ok(content.includes("Learning Through Research"));
    assert.ok(content.includes("Guided by Expert Insights"));

    assert.ok(content.includes("bg-[#DDF0FC]"));
    assert.ok(content.includes("bg-[#E6F5EF]"));
    assert.ok(content.includes("bg-[#FFF2D9]"));
    assert.ok(content.includes("#14213D"));
    assert.ok(content.includes("useReducedMotion"));

    // Ensure no leftover testimonial or yellow CTA copy
    assert.ok(!content.includes("Dr. Anuradha Sen"));
    assert.ok(!content.includes("See How The Approach Comes Together"));
    assert.ok(!content.includes("Join The Pilot"));

    if (PSYCHOLOGY_PILLARS) {
      assert.equal(PSYCHOLOGY_PILLARS.length, 3);
    }
  });
});

