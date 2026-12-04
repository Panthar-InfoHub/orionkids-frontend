import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";

import type * as ProgressionModule from "../lib/utils/warm-up-progression";
import type * as DataModule from "../components/warm-up/warm-up-data";

const progressionMod = (await import(
  pathToFileURL(path.resolve(process.cwd(), "lib/utils/warm-up-progression.ts")).href
)) as typeof ProgressionModule;

const dataMod = (await import(
  pathToFileURL(path.resolve(process.cwd(), "components/warm-up/warm-up-data.ts")).href
)) as typeof DataModule;

const {
  WARM_UP_DEFAULT_FALLBACK_GRAPHIC,
  shouldAutoAdvanceQuestion,
  isAnswerValidForQuestion,
  toggleMultiChoiceValue,
  parseMultiChoiceValues,
  advanceWarmUpStep,
  getWarmUpDraftStorageKey,
  reconcileWarmUpSessionDraft,
} = progressionMod;

const { WARM_UP_QUESTIONS } = dataMod;

test("every warm-up question references an existing local WebP graphic, fallback SVG, and accessible alt text", () => {
  const publicDir = path.resolve(process.cwd(), "public");
  assert.ok(WARM_UP_QUESTIONS.length >= 6);

  const fallbackPath = path.join(publicDir, WARM_UP_DEFAULT_FALLBACK_GRAPHIC.replace(/^\//, ""));
  assert.ok(fs.existsSync(fallbackPath), "Default warm-up fallback SVG should exist in public/");

  const seenAssets = new Set<string>();
  for (const question of WARM_UP_QUESTIONS) {
    assert.ok(question.graphic.src.startsWith("/assets/warm-up/"));
    assert.ok(question.graphic.src.endsWith(".webp"));
    assert.ok(question.graphic.alt.trim().length > 10);

    const diskPath = path.join(publicDir, question.graphic.src.replace(/^\//, ""));
    assert.ok(fs.existsSync(diskPath), `Graphic asset missing on disk: ${question.graphic.src}`);
    assert.ok(fs.statSync(diskPath).size > 5_000, `Graphic looks unexpectedly small: ${question.graphic.src}`);
    assert.ok(!seenAssets.has(question.graphic.src), `Duplicate graphic detected: ${question.graphic.src}`);
    seenAssets.add(question.graphic.src);

    const fallback = path.join(publicDir, question.graphic.fallbackSrc.replace(/^\//, ""));
    assert.ok(fs.existsSync(fallback));

    assert.equal(question.showQuestionGraphic, false, `Q${question.id} should prioritize option images`);
    if (question.layout !== "grid-4") {
      const optionAssets = new Set<string>();
      for (const opt of question.options) {
        assert.ok(opt.image, `Option ${opt.id} on Q${question.id} must define an image`);
        assert.ok(opt.image.src.startsWith("/assets/warm-up/options/"));
        assert.ok(opt.image.src.endsWith(".webp"));
        assert.ok(opt.image.alt.trim().length > 10);
        const optDiskPath = path.join(publicDir, opt.image.src.replace(/^\//, ""));
        assert.ok(fs.existsSync(optDiskPath), `Option asset missing: ${opt.image.src}`);
        assert.ok(fs.statSync(optDiskPath).size > 3_000, `Option asset unexpectedly small: ${opt.image.src}`);
        assert.ok(!optionAssets.has(opt.image.src), `Duplicate option asset inside Q${question.id}`);
        optionAssets.add(opt.image.src);

        const optFallback = path.join(publicDir, opt.image.fallbackSrc.replace(/^\//, ""));
        assert.ok(fs.existsSync(optFallback), `Option fallback missing: ${opt.image.fallbackSrc}`);
      }
    }
  }
});

test("auto-advance policy enables automatic progression only for single-choice and image-choice", () => {
  assert.equal(shouldAutoAdvanceQuestion("single-choice"), true);
  assert.equal(shouldAutoAdvanceQuestion("image-choice"), true);
  assert.equal(shouldAutoAdvanceQuestion("multi-choice"), false);
  assert.equal(shouldAutoAdvanceQuestion("text"), false);
  assert.equal(shouldAutoAdvanceQuestion("interactive"), false);
});

test("isAnswerValidForQuestion blocks empty, whitespace, and non-matching option IDs", () => {
  const q1 = WARM_UP_QUESTIONS[0];
  assert.equal(isAnswerValidForQuestion(q1, ""), false);
  assert.equal(isAnswerValidForQuestion(q1, "   "), false);
  assert.equal(isAnswerValidForQuestion(q1, "invalid-choice"), false);
  assert.equal(isAnswerValidForQuestion(q1, "drawing"), true);

  const textRule = { id: 99, questionType: "text" as const, required: true };
  assert.equal(isAnswerValidForQuestion(textRule, ""), false);
  assert.equal(isAnswerValidForQuestion(textRule, "   "), false);
  assert.equal(isAnswerValidForQuestion(textRule, "I love science"), true);

  const multiRule = {
    id: 100,
    questionType: "multi-choice" as const,
    required: true,
    options: [{ id: "art" }, { id: "math" }],
  };
  assert.equal(isAnswerValidForQuestion(multiRule, ""), false);
  assert.equal(isAnswerValidForQuestion(multiRule, "art"), true);
  assert.equal(isAnswerValidForQuestion(multiRule, "art,math"), true);
  assert.equal(isAnswerValidForQuestion(multiRule, "art,unknown"), false);
});

test("toggleMultiChoiceValue toggles selections cleanly without duplicates", () => {
  let value = toggleMultiChoiceValue("", "art");
  assert.equal(value, "art");
  value = toggleMultiChoiceValue(value, "math");
  assert.equal(value, "art,math");
  value = toggleMultiChoiceValue(value, "art");
  assert.equal(value, "math");
  assert.deepEqual(parseMultiChoiceValues("math, math, "), ["math"]);
});

test("advanceWarmUpStep moves step-by-step only when valid and stops cleanly on completion", () => {
  const total = WARM_UP_QUESTIONS.length;
  const first = WARM_UP_QUESTIONS[0];
  const last = WARM_UP_QUESTIONS[total - 1];

  const blocked = advanceWarmUpStep(0, total, first, "");
  assert.deepEqual(blocked, { nextStep: 0, nextIsCompleted: false, moved: false });

  const stepOneToTwo = advanceWarmUpStep(0, total, first, "puzzles");
  assert.deepEqual(stepOneToTwo, { nextStep: 1, nextIsCompleted: false, moved: true });

  const lastToDone = advanceWarmUpStep(total - 1, total, last, "happy");
  assert.deepEqual(lastToDone, { nextStep: total - 1, nextIsCompleted: true, moved: true });

  const alreadyDone = advanceWarmUpStep(total - 1, total, last, "happy", true);
  assert.deepEqual(alreadyDone, { nextStep: total - 1, nextIsCompleted: true, moved: false });
});

test("reconcileWarmUpSessionDraft restores valid progress, preserves edits, and rejects corrupted data", () => {
  assert.equal(getWarmUpDraftStorageKey("sess-42"), "orionkids:warm-up:draft:sess-42");
  assert.equal(getWarmUpDraftStorageKey(undefined), "orionkids:warm-up:draft:default");

  const restored = reconcileWarmUpSessionDraft(
    JSON.stringify({
      currentStep: 3,
      answers: {
        1: "drawing",
        2: "tampered-bad-value",
        3: "both",
        999: "drawing",
      },
    }),
    WARM_UP_QUESTIONS
  );

  assert.equal(restored.currentStep, 3);
  assert.deepEqual(restored.answers, { 1: "drawing", 3: "both" });

  const clamped = reconcileWarmUpSessionDraft(
    JSON.stringify({ currentStep: 99, answers: { 1: "music" } }),
    WARM_UP_QUESTIONS
  );
  assert.equal(clamped.currentStep, WARM_UP_QUESTIONS.length - 1);
  assert.deepEqual(clamped.answers, { 1: "music" });

  const malformed = reconcileWarmUpSessionDraft("{not-valid-json", WARM_UP_QUESTIONS);
  assert.deepEqual(malformed, { currentStep: 0, answers: {} });
});

