"use client";

import React, { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { WARM_UP_QUESTIONS } from "@/components/warm-up/warm-up-data";
import { WarmUpHeader } from "@/components/warm-up/warm-up-header";
import { WarmUpSidebar } from "@/components/warm-up/warm-up-sidebar";
import { OptionCard } from "@/components/warm-up/option-card";
import { StroopIntroCard } from "@/components/warm-up/stroop-intro-card";
import { WarmUpQuestionGraphic } from "@/components/warm-up/warm-up-question-graphic";
import { submitWarmUpAnswers } from "@/lib/api/warmup";
import { fetchCurrentUserProfile, getRouteForUserProfile } from "@/lib/api/auth";
import { setActiveChildId, getActiveChildId } from "@/lib/api/children";
import {
  WARM_UP_AUTO_ADVANCE_DELAY_MS,
  advanceWarmUpStep,
  getWarmUpDraftStorageKey,
  isAnswerValidForQuestion,
  parseMultiChoiceValues,
  reconcileWarmUpSessionDraft,
  shouldAutoAdvanceQuestion,
  toggleMultiChoiceValue,
} from "@/lib/utils/warm-up-progression";

const JAKARTA = "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif";
const LORA = "var(--font-lora), 'Lora', Georgia, serif";

function WarmUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramSessionId = searchParams.get("sessionId");
  const paramChildId = searchParams.get("childId");
  const prefersReducedMotion = useReducedMotion();

  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [isPauseModalOpen, setIsPauseModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingOptionId, setPendingOptionId] = useState<string | null>(null);
  const [draftStorageKey, setDraftStorageKey] = useState<string | null>(null);

  const isAdvancingRef = useRef(false);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const hasHydratedDraftRef = useRef(false);

  const clearPendingAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    isAdvancingRef.current = false;
    setPendingOptionId(null);
  }, []);

  useEffect(() => {
    return () => {
      clearPendingAutoAdvance();
    };
  }, [clearPendingAutoAdvance]);

  useEffect(() => {
    let isCancelled = false;
    async function verifyQuestAccess() {
      try {
        if (paramChildId) {
          setActiveChildId(paramChildId);
        }

        const profile = await fetchCurrentUserProfile();
        if (isCancelled) return;
        if (!profile) {
          router.replace("/login?redirect=/warm-up");
          return;
        }
        const destination = getRouteForUserProfile(profile, "/warm-up");
        if (destination !== "/warm-up") {
          router.replace(destination);
          return;
        }

        const targetChildId = paramChildId || getActiveChildId() || undefined;
        const { fetchCurrentSession } = await import("@/lib/api/session");
        const currentSession = await fetchCurrentSession(targetChildId);
        if (isCancelled) return;

        // If this specific session is already past warm-up, route forward
        if (currentSession && currentSession.isWarmUpCompleted && currentSession.currentStage !== "WARM_UP") {
          const gameMap: Record<number, string> = {
            1: "stroop",
            2: "card-flip",
            3: "pattern",
            4: "odd-one-out",
            5: "rule-discovery",
            6: "story-sequencing",
          };
          const gKey = gameMap[currentSession.currentGame] || "stroop";
          router.replace(`/games/${gKey}?level=${currentSession.currentLevel}&sessionId=${currentSession.id}`);
          return;
        }

        const scopeKey = getWarmUpDraftStorageKey(
          paramSessionId || currentSession?.id || targetChildId
        );
        try {
          const rawDraft = window.sessionStorage.getItem(scopeKey);
          const restored = reconcileWarmUpSessionDraft(rawDraft, WARM_UP_QUESTIONS);
          if (Object.keys(restored.answers).length > 0 || restored.currentStep > 0) {
            setAnswers(restored.answers);
            setCurrentStep(restored.currentStep);
          }
        } catch {
          // Ignore storage access issues cleanly
        }
        hasHydratedDraftRef.current = true;
        setDraftStorageKey(scopeKey);
        setIsVerifying(false);
      } catch {
        router.replace("/login?redirect=/warm-up");
      }
    }
    verifyQuestAccess();
    return () => {
      isCancelled = true;
    };
  }, [router, paramChildId, paramSessionId]);

  useEffect(() => {
    if (!hasHydratedDraftRef.current || !draftStorageKey) return;
    try {
      window.sessionStorage.setItem(
        draftStorageKey,
        JSON.stringify({ currentStep, answers })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [answers, currentStep, draftStorageKey]);

  const totalSteps = WARM_UP_QUESTIONS.length;
  const currentQuestion = WARM_UP_QUESTIONS[currentStep];
  const isLastStep = currentStep === totalSteps - 1;
  const selectedAnswer = answers[currentQuestion.id] || "";
  const isAnswerValid = isAnswerValidForQuestion(currentQuestion, selectedAnswer);
  const autoAdvanceEnabled = shouldAutoAdvanceQuestion(currentQuestion.questionType);
  const multiSelectedValues =
    currentQuestion.questionType === "multi-choice"
      ? new Set(parseMultiChoiceValues(selectedAnswer))
      : null;

  const handleSelectOption = (optionId: string) => {
    if (isAdvancingRef.current || isSubmitting || isCompleted) {
      return;
    }

    if (currentQuestion.questionType === "multi-choice") {
      const toggled = toggleMultiChoiceValue(answers[currentQuestion.id], optionId);
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: toggled,
      }));
      return;
    }

    if (!isAnswerValidForQuestion(currentQuestion, optionId)) {
      return;
    }

    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionId,
    }));

    const stepResult = advanceWarmUpStep(
      currentStep,
      totalSteps,
      currentQuestion,
      optionId,
      isCompleted
    );

    if (autoAdvanceEnabled && stepResult.moved) {
      clearPendingAutoAdvance();
      isAdvancingRef.current = true;
      setPendingOptionId(optionId);

      const delayMs = prefersReducedMotion ? 100 : WARM_UP_AUTO_ADVANCE_DELAY_MS;
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        autoAdvanceTimerRef.current = null;
        isAdvancingRef.current = false;
        setPendingOptionId(null);
        setCurrentStep(stepResult.nextStep);
        if (stepResult.nextIsCompleted) {
          setIsCompleted(true);
        }
      }, delayMs);
    }
  };

  const handleTextAnswerChange = (value: string) => {
    clearPendingAutoAdvance();
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: value,
    }));
  };

  const handleNext = () => {
    if (isAdvancingRef.current || isSubmitting) return;
    const stepResult = advanceWarmUpStep(
      currentStep,
      totalSteps,
      currentQuestion,
      selectedAnswer,
      isCompleted
    );
    if (!stepResult.moved) return;

    setCurrentStep(stepResult.nextStep);
    if (stepResult.nextIsCompleted) {
      setIsCompleted(true);
    }
  };

  const handleBack = () => {
    clearPendingAutoAdvance();
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    } else {
      router.push("/dashboard");
    }
  };

  const handleStartStroopGame = async () => {
    clearPendingAutoAdvance();
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      let resolvedSessionId = paramSessionId || undefined;
      const targetChildId = paramChildId || getActiveChildId() || undefined;

      if (!resolvedSessionId) {
        const { fetchCurrentSession } = await import("@/lib/api/session");
        const activeSess = await fetchCurrentSession(targetChildId);
        resolvedSessionId = activeSess?.id;
      }

      const response = await submitWarmUpAnswers({
        sessionId: resolvedSessionId,
        answers,
        completedAt: new Date().toISOString(),
      });

      if (!response.success) {
        throw new Error(response.message || "Failed to persist warm-up answers.");
      }

      if (draftStorageKey) {
        try {
          window.sessionStorage.removeItem(draftStorageKey);
        } catch {
          // Ignore storage errors
        }
      }

      const targetSessionId = response.sessionId || resolvedSessionId;
      const destination = targetSessionId
        ? `/games/stroop?level=1&sessionId=${encodeURIComponent(targetSessionId)}${paramChildId ? `&childId=${encodeURIComponent(paramChildId)}` : ""}`
        : response.nextGameRoute || "/games/stroop?level=1";

      router.push(destination);
    } catch (err) {
      console.error("Failed to submit warm-up answers:", err);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Could not save warm-up to the server. Please check your connection and retry."
      );
      setIsSubmitting(false);
    }
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-[#F0F6FA] flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center animate-pulse mb-3">
          <span className="text-xl">🎮</span>
        </div>
        <p className="text-xs font-bold text-slate-500">Checking quest access permissions...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F6FA] flex flex-col justify-between selection:bg-[#FFE066] selection:text-[#0A1D3D]">
      {/* 1. Header with Breadcrumb & Progress Stepper */}
      <WarmUpHeader
        currentStep={currentStep}
        totalSteps={totalSteps}
        isLastStep={isLastStep}
        isCompleted={isCompleted}
      />

      {/* 2. Main Content Area */}
      <main className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-14 py-2.5 sm:py-3.5 flex-1 flex flex-col md:flex-row items-start justify-between gap-4 lg:gap-6">
        {/* Left Column: Sidebar with Mascot */}
        <WarmUpSidebar
          tag={
            isCompleted
              ? "WARM-UP COMPLETE"
              : isLastStep
              ? "HOW YOU FEEL"
              : currentQuestion.tag
          }
          title={
            isCompleted ? (
              <>
                You’re Ready
                <br />
                For A Little Play!
              </>
            ) : isLastStep ? (
              <>
                Tell Us What
                <br />
                Feels Like You
              </>
            ) : (
              <>
                Let’s Get To
                <br />
                Know You
              </>
            )
          }
          subtitle={
            isCompleted ? (
              <>
                Thanks for sharing what makes you, you. Next comes a simple
                colour game.
              </>
            ) : isLastStep ? (
              <>
                Everyone learns differently.
                <br />
                Tell us what feels right for you.
              </>
            ) : (
              "There are no right or wrong answers. Just tell us what feels like you."
            )
          }
          bottomCardTitle={isLastStep ? "All feelings belong here." : "Take your time."}
          bottomCardBody={
            isLastStep
              ? "Need a moment? Rest or ask a grown-up to stay beside you."
              : "You can ask a grown-up to read the question with you."
          }
          plainBottomNote={
            isCompleted
              ? "Your answers help us understand you. They are not a score."
              : undefined
          }
        />

        {/* Right Column: Question Card or Stroop Intro Screen */}
        {isCompleted ? (
          <div className="w-full md:max-w-[940px] flex-1 flex flex-col gap-3">
            {errorMessage && (
              <div className="p-4 rounded-xl bg-rose-50 border-2 border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between">
                <span>{errorMessage}</span>
                <button
                  type="button"
                  onClick={() => handleStartStroopGame()}
                  className="px-3 py-1 bg-rose-600 text-white rounded-lg hover:bg-rose-700 text-xs font-bold cursor-pointer"
                >
                  Retry Save
                </button>
              </div>
            )}
            <StroopIntroCard
              onBack={() => {
                clearPendingAutoAdvance();
                setIsCompleted(false);
              }}
              onPause={() => {
                clearPendingAutoAdvance();
                setIsPauseModalOpen(true);
              }}
              onStartGame={handleStartStroopGame}
              isLoading={isSubmitting}
            />
          </div>
        ) : (
          <div className="w-full md:max-w-[940px] flex-1 bg-white rounded-[18px] sm:rounded-[20px] border border-[#E2E8F0] shadow-[0_6px_24px_rgba(10,29,61,0.03)] p-3.5 sm:p-5 flex flex-col justify-between gap-3 sm:gap-3.5 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentQuestion.id}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReducedMotion ? 0.08 : 0.2, ease: "easeOut" }}
                className="flex flex-col flex-1 justify-between gap-3 sm:gap-3.5"
              >
                {/* Question Header (shows reference graphic only when required by a question) */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 lg:gap-6">
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="text-[12px] font-bold tracking-[0.7px] text-[#526176] uppercase"
                        style={{ fontFamily: JAKARTA }}
                      >
                        A LITTLE ABOUT YOU
                      </span>

                      {autoAdvanceEnabled && (
                        <span
                          className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#EAF6FF] text-[#00668A] text-[12px] font-medium"
                          style={{ fontFamily: JAKARTA }}
                        >
                          Tap an answer to continue
                        </span>
                      )}
                    </div>

                    <h2
                      className="text-[19px] sm:text-[21px] lg:text-[24px] font-bold leading-[1.24] tracking-[-0.4px] text-[#0A1D3D]"
                      style={{ fontFamily: LORA }}
                    >
                      {currentQuestion.question}
                    </h2>

                    <p
                      className="text-[13.5px] sm:text-[14px] lg:text-[15px] leading-[1.4] text-[#526176]"
                      style={{ fontFamily: JAKARTA }}
                    >
                      {currentQuestion.subtitle}
                    </p>

                    {(pendingOptionId !== null || selectedAnswer) && (
                      <div className="pt-0.5 flex items-center" aria-live="polite">
                        {pendingOptionId !== null ? (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EAF7EF] text-[#0F5132] text-[12px] font-semibold"
                            style={{ fontFamily: JAKARTA }}
                          >
                            <span className="w-2 h-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
                            Saved! Moving ahead...
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F0E6FF] text-[#5B21B6] text-[12px] font-semibold"
                            style={{ fontFamily: JAKARTA }}
                          >
                            Previously chosen answer kept
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {currentQuestion.showQuestionGraphic && (
                    <WarmUpQuestionGraphic
                      graphic={currentQuestion.graphic}
                      stepNumber={currentQuestion.stepNumber}
                      totalSteps={totalSteps}
                    />
                  )}
                </div>

                {/* Options or Text Container */}
                {currentQuestion.questionType === "text" ? (
                  <div className="w-full max-w-[880px]">
                    <label
                      htmlFor={`warmup-text-${currentQuestion.id}`}
                      className="sr-only"
                    >
                      {currentQuestion.question}
                    </label>
                    <input
                      id={`warmup-text-${currentQuestion.id}`}
                      type="text"
                      value={selectedAnswer}
                      onChange={(e) => handleTextAnswerChange(e.target.value)}
                      placeholder="Type your answer here..."
                      className="w-full rounded-[12px] border border-[#E2E8F0] focus:border-[#6739B7] focus:outline-none px-3.5 py-2.5 text-[14px] sm:text-[15px] font-medium text-[#0A1D3D] bg-white"
                      style={{ fontFamily: JAKARTA }}
                    />
                  </div>
                ) : (
                  <div
                    className={`w-full max-w-[880px] ${
                      currentQuestion.layout === "grid-4"
                        ? "grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3"
                        : currentQuestion.layout === "grid-3"
                        ? "grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3"
                        : "grid grid-cols-2 gap-2.5 sm:gap-3"
                    }`}
                  >
                    {currentQuestion.options.map((option) => {
                      const isOptionSelected =
                        multiSelectedValues !== null
                          ? multiSelectedValues.has(option.id)
                          : selectedAnswer === option.id;

                      return (
                        <OptionCard
                          key={option.id}
                          option={option}
                          isSelected={isOptionSelected}
                          onSelect={handleSelectOption}
                          layout={currentQuestion.layout}
                          selectionMode={
                            currentQuestion.questionType === "multi-choice"
                              ? "multi"
                              : "single"
                          }
                          isPendingAdvance={pendingOptionId === option.id}
                          disabled={pendingOptionId !== null}
                        />
                      );
                    })}
                  </div>
                )}

                {/* Bottom Area */}
                <div className="flex flex-col gap-2 pt-0.5">
                  <p
                    className="text-[12px] sm:text-[12.5px] leading-[1.4] text-[#526176]"
                    style={{ fontFamily: JAKARTA }}
                  >
                    {currentQuestion.helperText}
                  </p>

                  {/* Compact Navigation Controls */}
                  <div className="pt-0.5 flex items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={handleBack}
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

                    <div className="flex items-center gap-2">
                      {isLastStep && (
                        <button
                          type="button"
                          onClick={() => {
                            clearPendingAutoAdvance();
                            setIsPauseModalOpen(true);
                          }}
                          className="inline-flex items-center justify-center h-[38px] sm:h-[40px] px-3 sm:px-4 rounded-[10px] border border-[#D8DFE8] text-[#0A1D3D] bg-white hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer select-none font-semibold text-[13px]"
                          style={{ fontFamily: JAKARTA }}
                        >
                          Take a pause
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleNext}
                        disabled={!isAnswerValid || pendingOptionId !== null}
                        className={`inline-flex items-center justify-center gap-1.5 h-[38px] sm:h-[40px] px-4 rounded-[10px] border-2 transition-all select-none text-[13px] font-bold ${
                          isAnswerValid && pendingOptionId === null
                            ? "border-[#0A1D3D] bg-[#FFD028] text-[#0A1D3D] shadow-[2px_2px_0px_#0A1D3D] hover:-translate-y-0.5 cursor-pointer"
                            : "bg-[#E2E8F0] text-[#94A3B8] border-transparent cursor-not-allowed"
                        }`}
                        style={{ fontFamily: JAKARTA }}
                      >
                        <span>{isLastStep ? "Finish warm-up" : "Continue"}</span>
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
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* 3. Compact Bottom Footer */}
      <footer className="w-full border-t border-[#D8DFE8] bg-transparent">
        <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-14 py-2 sm:py-2.5 flex flex-col sm:flex-row items-center justify-between gap-1.5">
          <p
            style={{
              fontFamily: JAKARTA,
              fontWeight: 400,
              fontSize: "11px",
              lineHeight: "100%",
              letterSpacing: "0%",
              color: "#526176",
            }}
          >
            © 2026 OrionKids Digital Solutions Pvt. Ltd.
          </p>
          <p
            style={{
              fontFamily: JAKARTA,
              fontWeight: 400,
              fontSize: "11px",
              lineHeight: "100%",
              letterSpacing: "0%",
              color: "#526176",
            }}
          >
            Assessment insights for learning and development. Not clinical diagnosis.
          </p>
        </div>
      </footer>

      {/* 4. Pause Modal */}
      {isPauseModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#0A1D3D]/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsPauseModalOpen(false)}
        >
          <div
            className="bg-white rounded-[24px] border border-[#E2E8F0] shadow-2xl p-6 sm:p-8 max-w-[440px] w-full text-center flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-16 rounded-full bg-[#EAF7EF] flex items-center justify-center text-3xl shadow-sm">
              🌱
            </div>

            <h3
              className="text-[22px] font-bold text-[#0A1D3D]"
              style={{ fontFamily: LORA }}
            >
              Take a Little Pause
            </h3>

            <p
              className="text-[14px] leading-[160%] text-[#526176]"
              style={{ fontFamily: JAKARTA }}
            >
              Every feeling is okay. Take a deep, slow breath and relax for a moment. There is no rush at all!
            </p>

            <button
              type="button"
              onClick={() => setIsPauseModalOpen(false)}
              className="mt-2 inline-flex items-center justify-center px-8 py-3 rounded-full font-bold text-[14px] text-[#0A1D3D] bg-[#FFD028] border-2 border-[#0A1D3D] shadow-[2px_2px_0px_#0A1D3D] hover:-translate-y-0.5 transition-transform cursor-pointer"
              style={{ fontFamily: JAKARTA }}
            >
              I&apos;m Ready to Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WarmUpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F0F6FA] flex flex-col items-center justify-center p-6">
          <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center animate-pulse mb-3">
            <span className="text-xl">🎮</span>
          </div>
          <p className="text-xs font-bold text-slate-500">Loading warm-up session...</p>
        </div>
      }
    >
      <WarmUpContent />
    </Suspense>
  );
}
