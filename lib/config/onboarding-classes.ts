import type { OnboardingPayload } from "@/lib/api/auth";

export interface ClassFieldOption {
  value: string;
  label: string;
}

export interface ClassDependentFieldConfig {
  key: string;
  label: string;
  type: "select" | "text";
  required: boolean;
  placeholder?: string;
  helperText?: string;
  options?: ClassFieldOption[];
}

export interface ClassOptionConfig {
  id: string;
  /** Exact value stored in backend `selectedClass` field */
  label: string;
  displayName: string;
  locked: boolean;
  statusBadge?: string;
  lockedReason?: string;
  typicalAgeRange: {
    min: number;
    max: number;
    label: string;
  };
  summary: string;
  dependentFields?: ClassDependentFieldConfig[];
}

/**
 * Authoritative class configuration for child onboarding.
 * Adding, unlocking, or customizing classes requires editing only this config
 * (or supplying server-driven configs with the same shape).
 */
export const ONBOARDING_CLASS_OPTIONS: readonly ClassOptionConfig[] = [
  {
    id: "class-1",
    label: "Classes 1",
    displayName: "Class 1",
    locked: false,
    typicalAgeRange: { min: 5, max: 7, label: "5–7 years" },
    summary: "Foundational cognitive quest designed for early primary learners.",
  },
  {
    id: "class-2",
    label: "Classes 2",
    displayName: "Class 2",
    locked: false,
    typicalAgeRange: { min: 6, max: 8, label: "6–8 years" },
    summary: "Progressive reasoning and pattern activities tailored for Grade 2 explorers.",
  },
  {
    id: "class-3",
    label: "Classes 3",
    displayName: "Class 3",
    locked: true,
    statusBadge: "Coming Soon",
    lockedReason: "Assessments for this class are coming soon.",
    typicalAgeRange: { min: 7, max: 9, label: "7–9 years" },
    summary: "Upper-primary logic and executive-function discovery track.",
  },
  {
    id: "class-4",
    label: "Classes 4",
    displayName: "Class 4",
    locked: true,
    statusBadge: "Coming Soon",
    lockedReason: "Assessments for this class are coming soon.",
    typicalAgeRange: { min: 8, max: 10, label: "8–10 years" },
    summary: "Advanced problem-solving and cognitive flexibility track.",
  },
];

export type FormFieldKey =
  | "childName"
  | "age"
  | "language"
  | "selectedClass"
  | "parentEmail"
  | "confirmParentEmail"
  | "parentMobile"
  | "isGuardian"
  | `dependent:${string}`;

export type FormFieldErrors = Partial<Record<FormFieldKey, string>>;

export interface ChildDetailsFormInput {
  childName: string;
  age: string;
  language: string;
  school: string;
  selectedClass: string;
  studentId: string;
  parentEmail: string;
  confirmParentEmail: string;
  parentMobile: string;
  isGuardian: boolean;
  dependentValues?: Record<string, string>;
}

export interface ChildDetailsValidationResult {
  isValid: boolean;
  fieldErrors: FormFieldErrors;
  summaryError: string | null;
  payload: Omit<OnboardingPayload, "idempotencyKey"> | null;
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function getClassConfigByLabel(
  options: readonly ClassOptionConfig[],
  label: string
): ClassOptionConfig | undefined {
  if (!label) return undefined;
  return options.find((item) => item.label === label);
}

export function getAvailableClassOptions(
  options: readonly ClassOptionConfig[]
): ClassOptionConfig[] {
  return options.filter((item) => !item.locked);
}

export function formatAvailableClassesList(
  options: readonly ClassOptionConfig[]
): string {
  const available = getAvailableClassOptions(options).map((item) => item.displayName);
  if (available.length === 0) return "";
  if (available.length === 1) return available[0];
  if (available.length === 2) return `${available[0]} or ${available[1]}`;
  return `${available.slice(0, -1).join(", ")}, or ${available[available.length - 1]}`;
}

export function buildLockedClassNotice(
  lockedOption: ClassOptionConfig,
  allOptions: readonly ClassOptionConfig[]
): string {
  const base = lockedOption.lockedReason
    ? `${lockedOption.displayName} is currently locked. ${lockedOption.lockedReason}`
    : `${lockedOption.displayName} is currently locked.`;
  const availableText = formatAvailableClassesList(allOptions);
  return availableText
    ? `${base} Please select ${availableText} to continue.`
    : base;
}

/**
 * Reconciles class-dependent field values when switching to a new class.
 * Removes stale keys that do not belong to `nextClassConfig` and clears
 * select values whose option does not exist in the new class's options.
 */
export function reconcileDependentValues(
  prevValues: Record<string, string>,
  nextClassConfig: ClassOptionConfig | undefined
): Record<string, string> {
  if (!nextClassConfig?.dependentFields?.length) {
    return {};
  }

  const nextValues: Record<string, string> = {};
  for (const field of nextClassConfig.dependentFields) {
    const existing = prevValues[field.key];
    if (!existing) continue;

    if (field.type === "select" && field.options) {
      const stillAllowed = field.options.some((opt) => opt.value === existing);
      if (stillAllowed) {
        nextValues[field.key] = existing;
      }
    } else {
      nextValues[field.key] = existing;
    }
  }
  return nextValues;
}

/**
 * Removes any `dependent:*` errors that no longer belong to the active class.
 */
export function reconcileDependentErrors(
  prevErrors: FormFieldErrors,
  nextClassConfig: ClassOptionConfig | undefined
): FormFieldErrors {
  const allowedKeys = new Set(
    (nextClassConfig?.dependentFields ?? []).map((f) => `dependent:${f.key}`)
  );
  const nextErrors: FormFieldErrors = {};
  for (const [key, val] of Object.entries(prevErrors)) {
    if (!val) continue;
    if (key.startsWith("dependent:") && !allowedKeys.has(key)) {
      continue;
    }
    nextErrors[key as FormFieldKey] = val;
  }
  return nextErrors;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmailFormat(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function isValidPhoneNumber(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (!/^[+\d\s\-()]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

/**
 * Validates the complete Basic Details Form and produces a clean,
 * API-compatible `OnboardingPayload` with zero stale or irrelevant class data.
 */
export function validateChildDetailsForm(
  input: ChildDetailsFormInput,
  classOptions: readonly ClassOptionConfig[] = ONBOARDING_CLASS_OPTIONS
): ChildDetailsValidationResult {
  const fieldErrors: FormFieldErrors = {};

  const trimmedName = input.childName.trim();
  if (!trimmedName) {
    fieldErrors.childName = "Please enter your child's full name.";
  } else if (trimmedName.length < 2) {
    fieldErrors.childName = "Child name must be at least 2 characters.";
  }

  const trimmedAge = input.age.trim();
  const isWholeNumber = /^\d+$/.test(trimmedAge);
  const ageNum = isWholeNumber ? parseInt(trimmedAge, 10) : NaN;
  if (!trimmedAge) {
    fieldErrors.age = "Please enter your child's age.";
  } else if (!isWholeNumber || isNaN(ageNum) || ageNum < 1 || ageNum > 18) {
    fieldErrors.age = "Please enter a valid whole age between 1 and 18.";
  }

  if (!input.language.trim()) {
    fieldErrors.language = "Please select a preferred home language.";
  }

  const chosenClass = getClassConfigByLabel(classOptions, input.selectedClass);
  if (!input.selectedClass.trim() || !chosenClass) {
    fieldErrors.selectedClass = "Please select your child's class.";
  } else if (chosenClass.locked) {
    fieldErrors.selectedClass = buildLockedClassNotice(chosenClass, classOptions);
  }

  // Validate class-dependent fields ONLY when applicable to the selected class
  if (chosenClass && !chosenClass.locked && chosenClass.dependentFields?.length) {
    const depValues = input.dependentValues ?? {};
    for (const depField of chosenClass.dependentFields) {
      const rawVal = (depValues[depField.key] ?? "").trim();
      if (depField.required && !rawVal) {
        fieldErrors[`dependent:${depField.key}`] = `Please provide ${depField.label.toLowerCase()}.`;
      } else if (
        rawVal &&
        depField.type === "select" &&
        depField.options &&
        !depField.options.some((opt) => opt.value === rawVal)
      ) {
        fieldErrors[`dependent:${depField.key}`] = `Please select a valid option for ${depField.label.toLowerCase()}.`;
      }
    }
  }

  const trimmedEmail = input.parentEmail.trim();
  if (!trimmedEmail) {
    fieldErrors.parentEmail = "Please enter the parent email address.";
  } else if (!isValidEmailFormat(trimmedEmail)) {
    fieldErrors.parentEmail = "Please enter a valid email address.";
  }

  const trimmedConfirmEmail = input.confirmParentEmail.trim();
  if (!trimmedConfirmEmail) {
    fieldErrors.confirmParentEmail = "Please confirm the parent email address.";
  } else if (normalizeEmail(trimmedEmail) !== normalizeEmail(trimmedConfirmEmail)) {
    fieldErrors.confirmParentEmail =
      "Email addresses do not match. The child's report will be emailed to this address.";
  }

  const trimmedMobile = input.parentMobile.trim();
  if (!trimmedMobile) {
    fieldErrors.parentMobile = "Please enter the parent mobile number.";
  } else if (!isValidPhoneNumber(trimmedMobile)) {
    fieldErrors.parentMobile = "Please enter a valid mobile number (7–15 digits).";
  }

  if (!input.isGuardian) {
    fieldErrors.isGuardian =
      "Parent or guardian consent is required to create your child's profile.";
  }

  const errorMessages = Object.values(fieldErrors).filter(Boolean) as string[];
  if (errorMessages.length > 0) {
    return {
      isValid: false,
      fieldErrors,
      summaryError: errorMessages[0],
      payload: null,
    };
  }

  return {
    isValid: true,
    fieldErrors: {},
    summaryError: null,
    payload: {
      childName: trimmedName,
      age: ageNum,
      language: input.language.trim(),
      school: input.school.trim() || undefined,
      selectedClass: chosenClass!.label,
      studentId: input.studentId.trim() || undefined,
      parentEmail: trimmedEmail,
      parentMobile: trimmedMobile,
      isGuardian: input.isGuardian,
    },
  };
}

