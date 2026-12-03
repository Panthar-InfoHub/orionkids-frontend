export type WarmUpQuestionType =
  | "single-choice"
  | "image-choice"
  | "multi-choice"
  | "text"
  | "interactive";

export interface WarmUpGraphic {
  src: string;
  fallbackSrc: string;
  alt: string;
  caption?: string;
}

export interface WarmUpQuestionRule {
  id: number;
  questionType: WarmUpQuestionType;
  required?: boolean;
  options?: ReadonlyArray<{ id: string }>;
}

export const WARM_UP_DEFAULT_FALLBACK_GRAPHIC = "/assets/warm-up/fallback.svg";
export const WARM_UP_AUTO_ADVANCE_DELAY_MS = 320;

export function shouldAutoAdvanceQuestion(
  questionType: WarmUpQuestionType
): boolean {
  return questionType === "single-choice" || questionType === "image-choice";
}

export function parseMultiChoiceValues(rawAnswer: string | undefined): string[] {
  if (!rawAnswer) return [];
  const seen = new Set<string>();
  const values: string[] = [];
  for (const part of rawAnswer.split(",")) {
    const trimmed = part.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      values.push(trimmed);
    }
  }
  return values;
}

export function toggleMultiChoiceValue(
  currentRaw: string | undefined,
  optionId: string
): string {
  const cleanId = optionId.trim();
  if (!cleanId) return parseMultiChoiceValues(currentRaw).join(",");

  const existing = parseMultiChoiceValues(currentRaw);
  const next = existing.includes(cleanId)
    ? existing.filter((id) => id !== cleanId)
    : [...existing, cleanId];

  return next.join(",");
}

export function isAnswerValidForQuestion(
  question: WarmUpQuestionRule,
  rawAnswer: string | undefined
): boolean {
  const trimmed = (rawAnswer ?? "").trim();

  if (question.required === false && !trimmed) {
    return true;
  }

  if (!trimmed) {
    return false;
  }

  const allowedIds = question.options
    ? new Set(question.options.map((opt) => opt.id))
    : null;

  switch (question.questionType) {
    case "single-choice":
    case "image-choice":
      return allowedIds ? allowedIds.has(trimmed) : true;
    case "multi-choice": {
      const selected = parseMultiChoiceValues(trimmed);
      if (selected.length === 0) return false;
      return allowedIds ? selected.every((id) => allowedIds.has(id)) : true;
    }
    case "text":
    case "interactive":
      return trimmed.length > 0;
    default:
      return false;
  }
}

export interface AdvanceStepResult {
  nextStep: number;
  nextIsCompleted: boolean;
  moved: boolean;
}

export function advanceWarmUpStep(
  currentStep: number,
  totalSteps: number,
  question: WarmUpQuestionRule | undefined,
  rawAnswer: string | undefined,
  isCompleted = false
): AdvanceStepResult {
  if (
    isCompleted ||
    totalSteps <= 0 ||
    currentStep < 0 ||
    currentStep >= totalSteps ||
    !question ||
    !isAnswerValidForQuestion(question, rawAnswer)
  ) {
    return {
      nextStep: currentStep,
      nextIsCompleted: isCompleted,
      moved: false,
    };
  }

  if (currentStep < totalSteps - 1) {
    return {
      nextStep: currentStep + 1,
      nextIsCompleted: false,
      moved: true,
    };
  }

  return {
    nextStep: currentStep,
    nextIsCompleted: true,
    moved: true,
  };
}

export function getWarmUpDraftStorageKey(scopeId?: string | null): string {
  const normalized = (scopeId ?? "").trim() || "default";
  return `orionkids:warm-up:draft:${normalized}`;
}

export interface WarmUpDraftState {
  currentStep: number;
  answers: Record<number, string>;
}

export function reconcileWarmUpSessionDraft(
  rawJson: string | null,
  questions: ReadonlyArray<WarmUpQuestionRule>
): WarmUpDraftState {
  if (!rawJson || questions.length === 0) {
    return { currentStep: 0, answers: {} };
  }

  try {
    const parsed = JSON.parse(rawJson) as {
      currentStep?: unknown;
      answers?: Record<string, unknown>;
    };

    const questionById = new Map<number, WarmUpQuestionRule>();
    for (const q of questions) {
      questionById.set(q.id, q);
    }

    const sanitizedAnswers: Record<number, string> = {};
    if (parsed && typeof parsed.answers === "object" && parsed.answers !== null) {
      for (const [key, value] of Object.entries(parsed.answers)) {
        const qId = Number(key);
        const question = questionById.get(qId);
        if (
          question &&
          typeof value === "string" &&
          isAnswerValidForQuestion(question, value)
        ) {
          sanitizedAnswers[qId] = value.trim();
        }
      }
    }

    const rawStep =
      typeof parsed?.currentStep === "number" && Number.isInteger(parsed.currentStep)
        ? parsed.currentStep
        : 0;
    const clampedStep = Math.max(0, Math.min(rawStep, questions.length - 1));

    return {
      currentStep: clampedStep,
      answers: sanitizedAnswers,
    };
  } catch {
    return { currentStep: 0, answers: {} };
  }
}

