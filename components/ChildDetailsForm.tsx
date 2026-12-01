"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  Clock,
  HeartHandshake,
  Loader2,
  ArrowRight,
  School,
  Smile,
  Lock,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Info,
} from "lucide-react";
import { fetchCurrentUserProfile, submitOnboarding, getRouteForUserProfile } from "@/lib/api/auth";
import {
  ONBOARDING_CLASS_OPTIONS,
  type ClassOptionConfig,
  type FormFieldErrors,
  type FormFieldKey,
  normalizeEmail,
  getClassConfigByLabel,
  buildLockedClassNotice,
  reconcileDependentValues,
  reconcileDependentErrors,
  validateChildDetailsForm,
} from "@/lib/config/onboarding-classes";

const JAKARTA = "[font-family:var(--font-plus-jakarta),sans-serif]";

const LABEL = "block mb-2 text-[13px] leading-[18px] font-semibold text-[#0B2A5B]";
const FIELD =
  "w-full h-[47px] px-[14px] rounded-[14px] bg-white border border-[#DCE4EF] text-[13px] font-medium text-[#0B2A5B] placeholder:text-[#8793A8] placeholder:font-normal focus:outline-none focus:border-[#00BCD4] focus:ring-2 focus:ring-[#00BCD4]/15 transition-all";
const FIELD_ERROR = "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15";

function RequiredMark() {
  return (
    <>
      <span className="text-rose-600 ml-0.5 font-bold" aria-hidden="true">
        *
      </span>
      <span className="sr-only"> (required)</span>
    </>
  );
}

function FieldErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-[11px] leading-4 font-semibold text-rose-600" role="alert">
      {message}
    </p>
  );
}

function SectionHead({
  icon,
  tint,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  tint: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <div
        className={`w-[34px] h-[34px] rounded-[10px] flex items-center justify-center shrink-0 ${tint}`}
      >
        {icon}
      </div>
      <div>
        <h3 className={`text-[16px] leading-5 font-bold text-[#0B2A5B] ${JAKARTA}`}>{title}</h3>
        <p className="mt-[3px] text-[11px] leading-4 text-[#5F6C82]">{subtitle}</p>
      </div>
    </div>
  );
}

export interface ChildDetailsFormProps {
  classOptions?: readonly ClassOptionConfig[];
}

export default function ChildDetailsForm({
  classOptions = ONBOARDING_CLASS_OPTIONS,
}: ChildDetailsFormProps) {
  const router = useRouter();
  const [childName, setChildName] = useState("");
  const [age, setAge] = useState("");
  const [language, setLanguage] = useState("");
  const [school, setSchool] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [isClassPickerOpen, setIsClassPickerOpen] = useState(true);
  const [dependentValues, setDependentValues] = useState<Record<string, string>>({});
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [studentId, setStudentId] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [confirmParentEmail, setConfirmParentEmail] = useState("");
  const [parentMobile, setParentMobile] = useState("");
  const [isGuardian, setIsGuardian] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FormFieldErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifyingAuth, setIsVerifyingAuth] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isSubmittingRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  const activeClassConfig = getClassConfigByLabel(classOptions, selectedClass);
  const showClassSelector = !activeClassConfig || activeClassConfig.locked || isClassPickerOpen;

  // Live email mismatch indicator for immediate feedback while typing confirmation
  const isParentEmailMismatch =
    confirmParentEmail.trim().length > 0 &&
    normalizeEmail(parentEmail) !== normalizeEmail(confirmParentEmail);

  const confirmEmailError =
    fieldErrors.confirmParentEmail ||
    (isParentEmailMismatch ? "Email addresses do not match." : undefined);

  // Soft guidance if entered age differs from typical class age range (non-blocking)
  const parsedAge = /^\d+$/.test(age.trim()) ? parseInt(age.trim(), 10) : NaN;
  const ageGuidanceNote =
    activeClassConfig &&
    !activeClassConfig.locked &&
    !isNaN(parsedAge) &&
    parsedAge >= 1 &&
    parsedAge <= 18 &&
    (parsedAge < activeClassConfig.typicalAgeRange.min ||
      parsedAge > activeClassConfig.typicalAgeRange.max)
      ? `Typical age for ${activeClassConfig.displayName} is ${activeClassConfig.typicalAgeRange.label}. You can still proceed if your child is in ${activeClassConfig.displayName}.`
      : null;

  const clearFieldError = (key: FormFieldKey) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // Authenticate and verify user state on mount
  useEffect(() => {
    let isCancelled = false;

    async function checkAuthAndPrefill() {
      try {
        const profile = await fetchCurrentUserProfile();

        if (isCancelled) return;

        if (!profile) {
          router.replace("/login?redirect=/onboarding");
          return;
        }

        const destination = getRouteForUserProfile(profile, "/onboarding");
        if (destination !== "/onboarding") {
          router.replace(destination);
          return;
        }

        if (profile.role === "ADMIN" && profile.status === "ACTIVE") {
          router.replace("/admin");
          return;
        }

        // Parent Email is intentionally NOT prefilled from the logged-in account:
        // in schools that account is the school's admin email, and the child's report
        // must be emailed to the real parent. Staff type it (and confirm it) every time.
        if (profile.childProfile?.parentMobile) {
          setParentMobile((prev) => prev || profile.childProfile?.parentMobile || "");
        }

        setIsVerifyingAuth(false);
      } catch (err) {
        console.error("Auth verification failed in ChildDetailsForm:", err);
        if (!isCancelled) {
          setIsVerifyingAuth(false);
        }
      }
    }

    checkAuthAndPrefill();

    return () => {
      isCancelled = true;
    };
  }, [router]);

  const handleSelectClass = (option: ClassOptionConfig) => {
    if (option.locked) {
      setLockedNotice(buildLockedClassNotice(option, classOptions));
      return;
    }

    setSelectedClass(option.label);
    setIsClassPickerOpen(false);
    setLockedNotice(null);
    setDependentValues((prev) => reconcileDependentValues(prev, option));
    setFieldErrors((prev) => {
      const reconciled = reconcileDependentErrors(prev, option);
      delete reconciled.selectedClass;
      return reconciled;
    });
  };

  const handleDependentValueChange = (fieldKey: string, value: string) => {
    setDependentValues((prev) => ({ ...prev, [fieldKey]: value }));
    clearFieldError(`dependent:${fieldKey}`);
  };

  const focusFirstInvalidControl = (errors: FormFieldErrors) => {
    const order: FormFieldKey[] = [
      "childName",
      "age",
      "language",
      "selectedClass",
      ...(activeClassConfig?.dependentFields?.map((f) => `dependent:${f.key}` as FormFieldKey) ??
        []),
      "parentEmail",
      "confirmParentEmail",
      "parentMobile",
      "isGuardian",
    ];
    const firstKey = order.find((key) => Boolean(errors[key]));
    if (!firstKey || !formRef.current) return;

    const idMap: Record<string, string> = {
      childName: "childName",
      age: "age",
      language: "language",
      selectedClass: "class-section-focus",
      parentEmail: "parentEmail",
      confirmParentEmail: "confirmParentEmail",
      parentMobile: "parentMobile",
      isGuardian: "guardian",
    };

    const targetId = firstKey.startsWith("dependent:")
      ? `dependent-${firstKey.slice("dependent:".length)}`
      : idMap[firstKey];
    const el = targetId ? document.getElementById(targetId) : null;
    if (el && typeof el.focus === "function") {
      el.focus({ preventScroll: false });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || isLoading) return;

    setErrorMessage(null);

    const validation = validateChildDetailsForm(
      {
        childName,
        age,
        language,
        school,
        selectedClass,
        studentId,
        parentEmail,
        confirmParentEmail,
        parentMobile,
        isGuardian,
        dependentValues,
      },
      classOptions
    );

    if (!validation.isValid || !validation.payload) {
      setFieldErrors(validation.fieldErrors);
      setErrorMessage(validation.summaryError);
      focusFirstInvalidControl(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    isSubmittingRef.current = true;
    setIsLoading(true);

    try {
      const idempotencyKey =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `idem_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      const result = await submitOnboarding({
        ...validation.payload,
        idempotencyKey,
      });

      // Save active child ID to client storage so quest sessions strictly target this child
      if (result?.childProfile?.id) {
        const { setActiveChildId } = await import("@/lib/api/children");
        setActiveChildId(result.childProfile.id);
        const { invalidateSessionCache } = await import("@/lib/api/session");
        invalidateSessionCache();
      }

      // If parent account is pending review, send to approval notice
      if (result?.user?.status === "PENDING") {
        router.push("/pending-approval");
        return;
      }

      // Active parent: start or resume quest specifically for this child
      const targetSessionId = result?.sessionId || result?.session?.id;
      const targetChildId = result?.childProfile?.id;
      const destination = targetSessionId
        ? `/warm-up?sessionId=${encodeURIComponent(targetSessionId)}&childId=${encodeURIComponent(targetChildId || "")}`
        : `/warm-up?childId=${encodeURIComponent(targetChildId || "")}`;

      router.push(destination);
    } catch (err) {
      console.error("Failed to submit onboarding:", err);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while saving onboarding details. Please try again."
      );
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  if (isVerifyingAuth) {
    return (
      <div className="w-full max-w-[824px] bg-white rounded-[24px] border border-[#E1E8F3] p-12 flex flex-col items-center justify-center min-h-[380px] shadow-[0_8px_30px_rgba(10,29,61,0.04)]">
        <Loader2 className="w-8 h-8 text-[#00BCD4] animate-spin mb-3" />
        <p className="text-xs font-bold text-slate-500">Verifying session &amp; loading profile...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[824px] bg-white rounded-[24px] border border-[#E1E8F3] shadow-[0_8px_30px_rgba(10,29,61,0.04)] p-6 sm:p-[36px] flex flex-col gap-[26px] select-none text-[#10345B]">
      {/* Meta row */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] leading-4 font-medium uppercase text-[#0B2A5B]">
          LET&apos;S GET TO KNOW YOUR CHILD
        </span>
        <span className="inline-flex items-center gap-1.5 text-[12px] leading-4 text-[#4B5870] shrink-0">
          <Clock className="w-[14px] h-[14px]" strokeWidth={1.8} aria-hidden="true" />
          About 2 minutes
        </span>
      </div>

      <div>
        <h2
          className={`text-[24px] sm:text-[28px] leading-[34px] font-extrabold tracking-[-0.02em] text-[#0B2A5B] ${JAKARTA}`}
        >
          A Little About Your Child
        </h2>
        <p className="mt-2.5 text-[13px] leading-5 text-[#4B5870]">
          Please fill in the details below. Fields without an asterisk are optional.
        </p>
        <p className="mt-1.5 text-[12px] leading-4 font-medium text-[#4B5870]">
          <span className="text-rose-600 font-bold" aria-hidden="true">
            *
          </span>{" "}
          Required fields
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          aria-live="assertive"
          className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2.5 animate-in fade-in"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        {/* ============ 1. CHILD DETAILS ============ */}
        <div className="border-t border-[#E7EDF6] pt-[30px] pb-[26px]">
          <SectionHead
            tint="bg-[#DDF1FC]"
            icon={<Smile className="w-[18px] h-[18px] text-[#0B2A5B]" strokeWidth={1.9} />}
            title="Child details"
            subtitle="The little things that help us get started."
          />

          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_180px] gap-x-5 gap-y-[18px]">
            <div>
              <label htmlFor="childName" className={LABEL}>
                Child Name
                <RequiredMark />
              </label>
              <input
                id="childName"
                type="text"
                required
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.childName)}
                aria-describedby={fieldErrors.childName ? "childNameError" : undefined}
                value={childName}
                onChange={(e) => {
                  setChildName(e.target.value);
                  clearFieldError("childName");
                }}
                placeholder="Enter your child's full name"
                className={`${FIELD} ${fieldErrors.childName ? FIELD_ERROR : ""}`}
              />
              <FieldErrorText id="childNameError" message={fieldErrors.childName} />
            </div>
            <div>
              <label htmlFor="age" className={LABEL}>
                Age
                <RequiredMark />
              </label>
              <input
                id="age"
                type="text"
                inputMode="numeric"
                required
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.age)}
                aria-describedby={fieldErrors.age ? "ageError" : undefined}
                value={age}
                onChange={(e) => {
                  setAge(e.target.value);
                  clearFieldError("age");
                }}
                placeholder="Age in years"
                className={`${FIELD} ${fieldErrors.age ? FIELD_ERROR : ""}`}
              />
              <FieldErrorText id="ageError" message={fieldErrors.age} />
            </div>
          </div>

          <div className="mt-[18px]">
            <label htmlFor="language" className={LABEL}>
              Preferred language
              <RequiredMark />
            </label>
            <div className="relative">
              <select
                id="language"
                required
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.language)}
                aria-describedby={fieldErrors.language ? "languageError" : undefined}
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  clearFieldError("language");
                }}
                className={`${FIELD} appearance-none pr-11 cursor-pointer ${
                  language === "" ? "!text-[#8793A8] !font-normal" : ""
                } ${fieldErrors.language ? FIELD_ERROR : ""}`}
              >
                <option value="" disabled>
                  Select home language
                </option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Bengali">Bengali</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Marathi">Marathi</option>
                <option value="Gujarati">Gujarati</option>
              </select>
              <ChevronDown
                className="absolute right-[18px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#2B3A55] pointer-events-none"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </div>
            <FieldErrorText id="languageError" message={fieldErrors.language} />
          </div>
        </div>

        {/* ============ 2. SCHOOL DETAILS ============ */}
        <div className="border-t border-[#E7EDF6] pt-[30px] pb-[26px]">
          <SectionHead
            tint="bg-[#E2F6EA]"
            icon={<School className="w-[18px] h-[18px] text-[#0B2A5B]" strokeWidth={1.9} />}
            title="School details"
            subtitle="Tell us about your child's learning environment."
          />

          <div>
            <label htmlFor="school" className={LABEL}>
              School <span className="font-normal text-[#4B5870]">· Optional</span>
            </label>
            <input
              id="school"
              type="text"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              placeholder="Enter school name"
              className={FIELD}
            />
          </div>

          <div className="mt-[18px]" id="class-section-focus" tabIndex={-1}>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span id="class-label" className={`${LABEL} !mb-0`}>
                Select Class
                <RequiredMark />
              </span>
              {activeClassConfig && !activeClassConfig.locked && !showClassSelector && (
                <button
                  type="button"
                  onClick={() => {
                    setIsClassPickerOpen(true);
                    setLockedNotice(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#00838F] hover:text-[#0B2A5B] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Change Class</span>
                </button>
              )}
            </div>

            {showClassSelector ? (
              <div
                role="radiogroup"
                aria-labelledby="class-label"
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.selectedClass)}
                aria-describedby={fieldErrors.selectedClass ? "selectedClassError" : undefined}
                className={`rounded-[16px] border bg-white p-2 flex flex-col gap-2 transition-all ${
                  fieldErrors.selectedClass ? "border-rose-400" : "border-[#DCE4EF]"
                }`}
              >
                {classOptions.map((c) => {
                  const isSelected = selectedClass === c.label;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-disabled={c.locked}
                      onClick={() => handleSelectClass(c)}
                      className={`w-full min-h-[47px] px-[14px] py-2 rounded-[12px] flex items-center justify-between gap-3 text-left text-[13px] transition-all ${
                        c.locked
                          ? "bg-[#F8FAFC] text-[#7B879B] border border-dashed border-[#E2E8F0] cursor-not-allowed select-none opacity-85 hover:bg-[#F1F5F9]"
                          : isSelected
                          ? "bg-[#EDE4FF] font-semibold text-[#0B2A5B] border border-[#C4B5FD] cursor-pointer"
                          : "font-medium text-[#0B2A5B] hover:bg-[#F6F2FF] border border-transparent cursor-pointer"
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className={c.locked ? "text-[#7B879B]" : "text-[#0B2A5B]"}>
                          {c.label}
                        </span>
                        {!c.locked && (
                          <span className="text-[11px] font-normal text-[#5F6C82]">
                            Typical age: {c.typicalAgeRange.label}
                          </span>
                        )}
                      </div>
                      {c.locked ? (
                        <div className="flex items-center gap-2 shrink-0">
                          {c.statusBadge && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E9EEF5] text-[#55657E] border border-[#D5DFEC]">
                              {c.statusBadge}
                            </span>
                          )}
                          <svg
                            className="w-[18px] h-[18px] text-[#55657E]"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            role="img"
                            aria-label="Locked"
                          >
                            <path d="M7 10V8a5 5 0 0 1 10 0v2h1a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 18 21H6a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 6 10h1zm2.2 0h5.6V8a2.8 2.8 0 0 0-5.6 0v2z" />
                          </svg>
                        </div>
                      ) : (
                        isSelected && (
                          <CheckCircle2
                            className="w-4 h-4 text-[#4338CA] shrink-0"
                            aria-hidden="true"
                          />
                        )
                      )}
                    </button>
                  );
                })}
                {activeClassConfig && !activeClassConfig.locked && (
                  <div className="pt-1 px-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setIsClassPickerOpen(false)}
                      className="text-[11px] font-semibold text-[#5F6C82] hover:text-[#0B2A5B] cursor-pointer"
                    >
                      Keep {activeClassConfig.label}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Filtered class view: only the selected class and its applicable context/fields remain visible */
              <div
                data-testid="selected-class-summary"
                className="rounded-[16px] border border-[#C4B5FD] bg-[#F7F4FF] p-4 transition-all duration-200 animate-in fade-in"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-5 h-5 text-[#4338CA] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[14px] font-bold text-[#0B2A5B]">
                          {activeClassConfig.label}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white text-[#4338CA] border border-[#DDD6FE]">
                          Typical age: {activeClassConfig.typicalAgeRange.label}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] leading-4 text-[#4B5870]">
                        {activeClassConfig.summary}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Dynamically rendered class-dependent fields (if configured for active class) */}
                {activeClassConfig.dependentFields &&
                  activeClassConfig.dependentFields.length > 0 && (
                    <div className="mt-4 pt-3.5 border-t border-[#E5DEFF] grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {activeClassConfig.dependentFields.map((depField) => {
                        const errKey = `dependent:${depField.key}` as FormFieldKey;
                        const depErr = fieldErrors[errKey];
                        const depVal = dependentValues[depField.key] ?? "";
                        const inputId = `dependent-${depField.key}`;
                        return (
                          <div key={depField.key}>
                            <label htmlFor={inputId} className={LABEL}>
                              {depField.label}
                              {depField.required ? (
                                <RequiredMark />
                              ) : (
                                <span className="font-normal text-[#4B5870]"> · Optional</span>
                              )}
                            </label>
                            {depField.type === "select" ? (
                              <div className="relative">
                                <select
                                  id={inputId}
                                  required={depField.required}
                                  aria-required={depField.required}
                                  aria-invalid={Boolean(depErr)}
                                  aria-describedby={depErr ? `${inputId}-error` : undefined}
                                  value={depVal}
                                  onChange={(e) =>
                                    handleDependentValueChange(depField.key, e.target.value)
                                  }
                                  className={`${FIELD} appearance-none pr-11 cursor-pointer ${
                                    depVal === "" ? "!text-[#8793A8] !font-normal" : ""
                                  } ${depErr ? FIELD_ERROR : ""}`}
                                >
                                  <option value="" disabled>
                                    {depField.placeholder || "Select an option"}
                                  </option>
                                  {(depField.options ?? []).map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                                <ChevronDown
                                  className="absolute right-[18px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#2B3A55] pointer-events-none"
                                  strokeWidth={1.8}
                                  aria-hidden="true"
                                />
                              </div>
                            ) : (
                              <input
                                id={inputId}
                                type="text"
                                required={depField.required}
                                aria-required={depField.required}
                                aria-invalid={Boolean(depErr)}
                                aria-describedby={depErr ? `${inputId}-error` : undefined}
                                value={depVal}
                                onChange={(e) =>
                                  handleDependentValueChange(depField.key, e.target.value)
                                }
                                placeholder={depField.placeholder || ""}
                                className={`${FIELD} ${depErr ? FIELD_ERROR : ""}`}
                              />
                            )}
                            {depField.helperText && (
                              <p className="mt-1 text-[11px] text-[#5F6C82]">{depField.helperText}</p>
                            )}
                            <FieldErrorText id={`${inputId}-error`} message={depErr} />
                          </div>
                        );
                      })}
                    </div>
                  )}
              </div>
            )}

            <FieldErrorText id="selectedClassError" message={fieldErrors.selectedClass} />

            {ageGuidanceNote && !showClassSelector && (
              <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-4 text-[#4B5870]">
                <Info className="w-3.5 h-3.5 text-[#00838F] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{ageGuidanceNote}</span>
              </p>
            )}

            {lockedNotice && showClassSelector && (
              <div
                role="status"
                className="mt-2.5 flex items-start justify-between gap-2.5 p-3 rounded-[12px] bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-[12px] leading-5 animate-in fade-in"
              >
                <div className="flex items-start gap-2.5">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" aria-hidden="true" />
                  <p className="font-semibold text-[#92400E]">{lockedNotice}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setLockedNotice(null)}
                  className="text-[#B45309] hover:text-[#78350F] p-0.5 text-base font-bold leading-none cursor-pointer"
                  aria-label="Dismiss notice"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          <div className="mt-[18px]">
            <label htmlFor="studentId" className={LABEL}>
              Student ID · <span className="font-normal text-[#4B5870]">If available</span>
            </label>
            <input
              id="studentId"
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="Enter student ID, if available"
              className={FIELD}
            />
          </div>
        </div>

        {/* ============ 3. PARENT / GUARDIAN ============ */}
        <div className="border-t border-[#E7EDF6] pt-[30px]">
          <SectionHead
            tint="bg-[#FDE8F0]"
            icon={<HeartHandshake className="w-[18px] h-[18px] text-[#0B2A5B]" strokeWidth={1.9} />}
            title="Parent / guardian"
            subtitle="A way to keep you involved in your child's journey."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-[18px]">
            <div>
              <label htmlFor="parentEmail" className={LABEL}>
                Parent Email
                <RequiredMark />
              </label>
              <input
                id="parentEmail"
                type="email"
                required
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.parentEmail)}
                aria-describedby={fieldErrors.parentEmail ? "parentEmailError" : undefined}
                value={parentEmail}
                onChange={(e) => {
                  setParentEmail(e.target.value);
                  clearFieldError("parentEmail");
                  clearFieldError("confirmParentEmail");
                }}
                placeholder="parent@example.com"
                autoComplete="off"
                className={`${FIELD} ${fieldErrors.parentEmail ? FIELD_ERROR : ""}`}
              />
              <FieldErrorText id="parentEmailError" message={fieldErrors.parentEmail} />
              <p className="mt-1.5 text-[11px] leading-4 text-[#5F6C82]">
                The child&apos;s learning report will be emailed to this address.
              </p>
            </div>
            <div>
              <label htmlFor="confirmParentEmail" className={LABEL}>
                Confirm Parent Email
                <RequiredMark />
              </label>
              <input
                id="confirmParentEmail"
                type="email"
                required
                aria-required="true"
                value={confirmParentEmail}
                onChange={(e) => {
                  setConfirmParentEmail(e.target.value);
                  clearFieldError("confirmParentEmail");
                }}
                placeholder="Type the parent email again"
                autoComplete="off"
                aria-invalid={Boolean(confirmEmailError)}
                aria-describedby={confirmEmailError ? "confirmParentEmailError" : undefined}
                className={`${FIELD} ${confirmEmailError ? FIELD_ERROR : ""}`}
              />
              <FieldErrorText id="confirmParentEmailError" message={confirmEmailError} />
            </div>
            <div>
              <label htmlFor="parentMobile" className={LABEL}>
                Parent Mobile Number
                <RequiredMark />
              </label>
              <input
                id="parentMobile"
                type="tel"
                required
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.parentMobile)}
                aria-describedby={fieldErrors.parentMobile ? "parentMobileError" : undefined}
                value={parentMobile}
                onChange={(e) => {
                  setParentMobile(e.target.value);
                  clearFieldError("parentMobile");
                }}
                placeholder="+91 98765 43210"
                className={`${FIELD} ${fieldErrors.parentMobile ? FIELD_ERROR : ""}`}
              />
              <FieldErrorText id="parentMobileError" message={fieldErrors.parentMobile} />
            </div>
          </div>

          {/* Consent */}
          <div
            className={`mt-[18px] rounded-[16px] bg-[#F1ECFF] border p-4 flex items-start gap-3 transition-colors ${
              fieldErrors.isGuardian ? "border-rose-400" : "border-[#E7DFFF]"
            }`}
          >
            <span className="relative mt-px shrink-0 w-[19px] h-[19px]">
              <input
                id="guardian"
                type="checkbox"
                required
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.isGuardian)}
                aria-describedby={fieldErrors.isGuardian ? "guardianError" : undefined}
                checked={isGuardian}
                onChange={(e) => {
                  setIsGuardian(e.target.checked);
                  clearFieldError("isGuardian");
                }}
                className="peer appearance-none w-full h-full rounded-[5px] border-2 border-[#7C7B96] bg-white checked:bg-[#0B2A5B] checked:border-[#0B2A5B] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BCD4]/50"
              />
              <Check
                className="pointer-events-none absolute inset-0 m-auto w-3 h-3 text-white opacity-0 peer-checked:opacity-100"
                strokeWidth={3.5}
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0">
              <label
                htmlFor="guardian"
                className="block text-[13px] leading-[21px] text-[#1F2E4D] cursor-pointer"
              >
                I am this child&apos;s parent or guardian. I agree to OrionKids using the details I
                provide to create my child&apos;s learning profile and support their learning
                activities.
                <RequiredMark />
              </label>
              <Link
                href="/privacy-policy"
                className="mt-0.5 inline-block text-[13px] leading-5 font-medium text-[#4338CA] underline underline-offset-2 hover:text-[#0B2A5B]"
              >
                Read how we use your information
              </Link>
              <FieldErrorText id="guardianError" message={fieldErrors.isGuardian} />
            </div>
          </div>
        </div>

        {/* Action bar */}
        <div className="mt-7 flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
          <span className="text-[11px] leading-4 text-[#55627A]">
            Next: Review your child&apos;s profile
          </span>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-6 rounded-[14px] bg-[#4FDDA6] border-2 border-[#0A1D3D] shadow-[3px_3px_0_0_#0A1D3D] text-[14px] font-extrabold text-[#0A1D3D] transition-all cursor-pointer hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_0_#0A1D3D] disabled:opacity-60 disabled:cursor-progress ${JAKARTA}`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
