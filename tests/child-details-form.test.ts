import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ClassOptionConfig } from "../lib/config/onboarding-classes";

const {
  ONBOARDING_CLASS_OPTIONS,
  buildLockedClassNotice,
  reconcileDependentValues,
  reconcileDependentErrors,
  validateChildDetailsForm,
  getClassConfigByLabel,
  getAvailableClassOptions,
} = (await import(
  pathToFileURL(path.resolve(process.cwd(), "lib/config/onboarding-classes.ts")).href
)) as typeof import("../lib/config/onboarding-classes");

const CUSTOM_SCALABLE_CLASSES: ClassOptionConfig[] = [
  {
    id: "class-1",
    label: "Classes 1",
    displayName: "Class 1",
    locked: false,
    typicalAgeRange: { min: 5, max: 7, label: "5–7 years" },
    summary: "Early primary track",
    dependentFields: [
      {
        key: "readingSupport",
        label: "Reading Support",
        type: "select",
        required: true,
        options: [
          { value: "pictures", label: "Picture cues" },
          { value: "audio", label: "Read-aloud audio" },
        ],
      },
    ],
  },
  {
    id: "class-3",
    label: "Classes 3",
    displayName: "Class 3",
    locked: false,
    typicalAgeRange: { min: 7, max: 9, label: "7–9 years" },
    summary: "Intermediate track",
    dependentFields: [
      {
        key: "focusTrack",
        label: "Class 3 Focus Track",
        type: "select",
        required: true,
        options: [
          { value: "logic", label: "Logic Puzzles" },
          { value: "memory", label: "Memory Mastery" },
        ],
      },
      {
        key: "readingSupport",
        label: "Reading Support",
        type: "select",
        required: false,
        options: [{ value: "audio", label: "Read-aloud audio" }],
      },
    ],
  },
  {
    id: "class-5",
    label: "Classes 5",
    displayName: "Class 5",
    locked: false,
    typicalAgeRange: { min: 9, max: 11, label: "9–11 years" },
    summary: "Advanced track",
    dependentFields: [
      {
        key: "olympiadInterest",
        label: "Olympiad Interest",
        type: "text",
        required: false,
      },
    ],
  },
];

describe("OrionKids — Basic Details Form Config, Filtering & Validation", () => {
  it("1. ChildDetailsForm renders required asterisks, legend, and dynamic class filtering without hardcoded class branches", () => {
    const formPath = path.resolve(process.cwd(), "components/ChildDetailsForm.tsx");
    const content = fs.readFileSync(formPath, "utf-8");

    assert.ok(content.includes("Required fields"), "Form must include '* Required fields' legend");
    assert.ok(content.includes("RequiredMark"), "Form must render accessible RequiredMark indicator");
    assert.ok(content.includes('aria-required="true"'), "Required controls must expose aria-required");
    assert.ok(
      content.includes('School <span className="font-normal text-[#4B5870]">· Optional</span>'),
      "Optional School field must not display an asterisk"
    );
    assert.ok(
      content.includes('Student ID · <span className="font-normal text-[#4B5870]">If available</span>'),
      "Optional Student ID field must not display an asterisk"
    );
    assert.ok(
      !content.includes("Assessments for Classes 3 & 4"),
      "Form must not hardcode class-specific locked notices"
    );
    assert.ok(
      content.includes("reconcileDependentValues"),
      "Form must reconcile dependent values when changing classes"
    );
  });

  it("2. Locked class notice dynamically lists available unlocked classes from config", () => {
    const available = getAvailableClassOptions(ONBOARDING_CLASS_OPTIONS);
    assert.equal(available.length, 2);
    const locked = getClassConfigByLabel(ONBOARDING_CLASS_OPTIONS, "Classes 3");
    assert.ok(locked && locked.locked);
    const notice = buildLockedClassNotice(locked, ONBOARDING_CLASS_OPTIONS);
    assert.ok(notice.includes("Class 3 is currently locked"));
    assert.ok(notice.includes("Class 1 or Class 2"));
  });

  it("3. Changing from Class 3 to Class 5 clears stale/irrelevant class-dependent values and errors", () => {
    const class3 = getClassConfigByLabel(CUSTOM_SCALABLE_CLASSES, "Classes 3");
    const class5 = getClassConfigByLabel(CUSTOM_SCALABLE_CLASSES, "Classes 5");
    assert.ok(class3 && class5);

    const prevValues = {
      focusTrack: "logic",
      readingSupport: "audio",
    };
    const nextValues = reconcileDependentValues(prevValues, class5);
    assert.deepEqual(nextValues, {}, "All Class 3 dependent values must be cleared for Class 5");

    const prevErrors = {
      childName: "Keep common field error",
      "dependent:focusTrack": "Stale Class 3 error",
    };
    const nextErrors = reconcileDependentErrors(prevErrors, class5);
    assert.equal(nextErrors.childName, "Keep common field error");
    assert.equal(nextErrors["dependent:focusTrack"], undefined);
  });

  it("4. Switching to a class with overlapping select keys clears disallowed option values", () => {
    const class3 = getClassConfigByLabel(CUSTOM_SCALABLE_CLASSES, "Classes 3");
    const reconciled = reconcileDependentValues(
      { readingSupport: "pictures" },
      class3
    );
    assert.deepEqual(reconciled, {});
  });

  it("5. Empty or invalid required fields are rejected with field-level messages", () => {
    const res = validateChildDetailsForm({
      childName: "   ",
      age: "7abc",
      language: "",
      school: "",
      selectedClass: "",
      studentId: "",
      parentEmail: "invalid-email",
      confirmParentEmail: "mismatch@example.com",
      parentMobile: "123",
      isGuardian: false,
    });

    assert.equal(res.isValid, false);
    assert.equal(res.payload, null);
    assert.ok(res.fieldErrors.childName);
    assert.ok(res.fieldErrors.age);
    assert.ok(res.fieldErrors.language);
    assert.ok(res.fieldErrors.selectedClass);
    assert.ok(res.fieldErrors.parentEmail);
    assert.ok(res.fieldErrors.confirmParentEmail);
    assert.ok(res.fieldErrors.parentMobile);
    assert.ok(res.fieldErrors.isGuardian);
  });

  it("6. Rejects locked class selection on submission", () => {
    const res = validateChildDetailsForm({
      childName: "Aarav Sharma",
      age: "8",
      language: "English",
      school: "",
      selectedClass: "Classes 3",
      studentId: "",
      parentEmail: "parent@example.com",
      confirmParentEmail: "parent@example.com",
      parentMobile: "+91 98765 43210",
      isGuardian: true,
    });

    assert.equal(res.isValid, false);
    assert.ok(res.fieldErrors.selectedClass?.includes("locked"));
  });

  it("7. Validates class-dependent fields ONLY for the active class and omits stale fields from API payload", () => {
    const invalidForClass3 = validateChildDetailsForm(
      {
        childName: "Aarav Sharma",
        age: "8",
        language: "English",
        school: "",
        selectedClass: "Classes 3",
        studentId: "",
        parentEmail: "parent@example.com",
        confirmParentEmail: "parent@example.com",
        parentMobile: "+91 98765 43210",
        isGuardian: true,
        dependentValues: {},
      },
      CUSTOM_SCALABLE_CLASSES
    );
    assert.equal(invalidForClass3.isValid, false);
    assert.ok(invalidForClass3.fieldErrors["dependent:focusTrack"]);

    const validForClass5 = validateChildDetailsForm(
      {
        childName: "Aarav Sharma",
        age: "10",
        language: "English",
        school: "  ",
        selectedClass: "Classes 5",
        studentId: "",
        parentEmail: "Parent@Example.com",
        confirmParentEmail: "parent@example.com",
        parentMobile: "+91 98765 43210",
        isGuardian: true,
        dependentValues: { focusTrack: "logic" },
      },
      CUSTOM_SCALABLE_CLASSES
    );
    assert.equal(validForClass5.isValid, true);
    assert.deepEqual(validForClass5.payload, {
      childName: "Aarav Sharma",
      age: 10,
      language: "English",
      school: undefined,
      selectedClass: "Classes 5",
      studentId: undefined,
      parentEmail: "Parent@Example.com",
      parentMobile: "+91 98765 43210",
      isGuardian: true,
    });
  });
});
