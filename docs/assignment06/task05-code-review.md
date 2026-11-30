# Assignment #06: Task #05 — Agentic Code Review and Correction

**Project:** Smart Campus Room Availability Checker  
**Student:** Medetkhan Aruzhan  
**Date:** November 30, 2026  
**Status:** Review & Corrections Completed  
**Review Scope:** Comprehensive inspection across Functional Correctness, Input Validation, Security, Maintainability, Test Coverage, Error Handling, Contract Compliance, and UI Behavior.  

---

## 1. Executive Summary

This document records the complete cycle of **Task #05: Agentic Code Review and Correction**. 

Following the initial read-only review, seven candidate findings were investigated. The student developer explicitly approved implementing targeted corrections for two confirmed defects:
1. **REV-01 (High):** Rejection of fractional-minute time values in input validation.
2. **REV-02 (Medium):** Elimination of `"NaN:NaN"` in UI time hints when input fields are cleared.

Prior to modifying production source code, regression tests were added and executed to capture **18 genuine, reproducible failures**. Production code in [`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts) was then corrected. Post-fix verification confirmed **123 passed out of 123 tests across 10 test files**, with zero TypeScript errors, zero ESLint warnings, and a clean production build.

> [!NOTE]
> **Baseline Integrity Notice:**  
> The `currentTime` range validation and `24:00` endpoint formatting corrections existed prior to this assignment. In accordance with project instructions, they are recognized as existing baseline functionality and are not claimed as new Task #05 fixes.

---

## 2. Review Findings Table

| Finding ID | Category | Severity | File & Lines | Description | Classification | Resolution Status |
| :---: | :---: | :---: | :--- | :--- | :---: | :--- |
| **REV-01** | Input Validation | **High** | [`src/lib/availability.ts:51-56`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L51-L56) | Fractional-minute inputs (e.g., `660.5`) passed validation and were approved as `AVAILABLE`. | **CONFIRMED DEFECT** | **FIXED** (Added `Number.isInteger()` check; emits `OUT_OF_RANGE`). |
| **REV-02** | UI / Robustness | **Medium** | [`src/lib/availability.ts:36-41`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L36-L41) | Clearing a time field in the UI caused `minutesToHHMM(NaN)` to render `"NaN:NaN"` in the hint span. | **CONFIRMED DEFECT** | **FIXED** (Added `Number.isFinite()` guard returning `""`). |
| **REV-03** | Maintainability | **Low** | [`package.json:16`](file:///Users/aruzhanmedetkhan/Downloads/project%203/package.json#L16) | `@supabase/supabase-js` declared in `dependencies` with zero references in `src/`. | **CONFIRMED HYGIENE** | Cataloged (dependency removal prohibited without explicit owner approval). |
| **REV-04** | Design / Rule | **Low** | [`src/lib/roomFilters.ts:3-6`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/roomFilters.ts#L3-L6) | `toAttendeeCount()` silently coerces `NaN`, `0`, and negative attendee values to `1`. | **CONFIRMED DESIGN SMELL** | Cataloged as inconsistency with the "no silent corrections" rule. |
| **REV-05** | Validation Logic | **Info** | [`src/lib/availability.ts:73-77`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L73-L77) | Validation order checks duration cap before room blocked status. | **PLAUSIBLE DESIGN CHOICE** | Retained existing order (interval well-formedness before resource state). |
| **REV-06** | Contract Handling | **Low** | [`src/lib/availability.ts:121`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L121) | When `startTime + duration > 1440`, adapter triggers `OUT_OF_RANGE` rather than `EXCEEDS_MAX_DURATION`. | **PLAUSIBLE BOUNDARY BEHAVIOR** | Retained behavior (operating day boundary takes precedence). |
| **REV-07** | Test Coverage | **Medium** | [`src/lib/contract.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/contract.test.ts) | Contract test suite lacked an explicit test for the exact upper boundary of 120 minutes. | **CONFIRMED TEST GAP** | **RESOLVED** (Added scenario T13). |

---

## 3. Approved Corrections Implementation Details

### 3.1 Correction REV-01: Strict Integer Minutes Validation
* **Problem:** The common contract specifies that all time inputs are integer minutes ($0–1440$). However, `validateTimeInputs()` only checked finiteness and range ($0 \le \text{time} \le 1440$). A fractional input such as `startTime = 660.5` passed validation and was approved.
* **Solution:**
  1. Updated `validateTimeInputs()` in `src/lib/availability.ts` to reject non-integers using `!Number.isInteger(time)` with reason `"Times must be whole numbers between 0 and 1440 minutes."` and canonical reasonCode `'OUT_OF_RANGE'`.
  2. Updated `checkAvailabilityContract()` to directly validate `duration` as an integer.
* **Before Code ([`src/lib/availability.ts:51-54`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L51-L54)):**
  ```typescript
  if (times.some((time) => !Number.isFinite(time) || time < 0 || time > MINUTES_IN_DAY)) {
    return { available: false, reason: 'Times must be between 0 and 1440 minutes.', reasonCode: 'OUT_OF_RANGE' };
  }
  return null;
  ```
* **After Code ([`src/lib/availability.ts:51-60`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L51-L60)):**
  ```typescript
  if (times.some((time) => !Number.isFinite(time) || time < 0 || time > MINUTES_IN_DAY)) {
    return { available: false, reason: 'Times must be between 0 and 1440 minutes.', reasonCode: 'OUT_OF_RANGE' };
  }

  if (times.some((time) => !Number.isInteger(time))) {
    return { available: false, reason: 'Times must be whole numbers between 0 and 1440 minutes.', reasonCode: 'OUT_OF_RANGE' };
  }

  return null;
  ```

### 3.2 Correction REV-02: Non-Finite Input Sanitization in `minutesToHHMM()`
* **Problem:** Clearing a time input field in the UI sets state to `NaN`. Calling `minutesToHHMM(NaN)` computed `Math.floor(NaN / 60)` and returned the string `"NaN:NaN"`, rendering an unhandled token directly in the UI.
* **Solution:** Added a guard in `minutesToHHMM()` returning an empty string `""` whenever `min` is not finite (`NaN`, `Infinity`, `-Infinity`).
* **Before Code ([`src/lib/availability.ts:36-41`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L36-L41)):**
  ```typescript
  export function minutesToHHMM(min: number): string {
    const clamped = Math.max(0, Math.min(MINUTES_IN_DAY, Math.round(min)));
    const h = Math.floor(clamped / 60);
    const m = clamped % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }
  ```
* **After Code ([`src/lib/availability.ts:36-44`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L36-L44)):**
  ```typescript
  export function minutesToHHMM(min: number): string {
    if (!Number.isFinite(min)) {
      return '';
    }
    const clamped = Math.max(0, Math.min(MINUTES_IN_DAY, Math.round(min)));
    const h = Math.floor(clamped / 60);
    const m = clamped % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }
  ```

---

## 4. Empirical Test Evidence: Before vs. After Correction

### 4.1 Actual Failing Test Execution Before Correction
Prior to modifying `src/lib/availability.ts`, regression tests were added and executed. The suite produced **18 genuine failures out of 123 tests**:

```text
RUN v2.1.9 /Users/aruzhanmedetkhan/Downloads/project 3

FAIL src/lib/contract.test.ts (1 failed)
  × T09: Fractional start time -> available=false, reasonCode=OUT_OF_RANGE
    AssertionError: expected { available: true, message: 'Available', reasonCode: 'AVAILABLE' }
    to deeply equal { available: false, message: 'Times must be whole numbers...', reasonCode: 'OUT_OF_RANGE' }

FAIL src/lib/assignment06-task05.test.ts (16 failed)
  × rejects fractional startTime: 660.5 (expected false, received true)
  × rejects fractional startTime: 600.25 (expected false, received true)
  × rejects fractional startTime: 0.1 (expected false, received true)
  × rejects fractional startTime: 1439.9 (expected false, received true)
  × rejects fractional endTime: 720.5 (expected false, received true)
  × rejects fractional endTime: 661.1 (expected false, received true)
  × rejects fractional currentTime: 540.25 (expected false, received true)
  × rejects fractional currentTime: 0.5 (expected false, received true)
  × rejects fractional currentTime: 539.9 (expected false, received true)
  × rejects fractional duration in contract adapter: 60.5 (expected false, received true)
  × rejects fractional duration in contract adapter: 0.5 (expected false, received true)
  × rejects fractional duration in contract adapter: 119.9 (expected false, received true)
  × returns empty string for non-finite input: NaN (expected '', received 'NaN:NaN')
  × returns empty string for non-finite input: Infinity (expected '', received '24:00')
  × returns empty string for non-finite input: -Infinity (expected '', received '00:00')

FAIL src/App.task05.test.tsx (1 failed)
  × clearing a time input field does not display "NaN:NaN" in the hint span
    AssertionError: expected null not to be null (found element containing "NaN:NaN")

Test Files  3 failed | 7 passed (10)
     Tests  18 failed | 105 passed (123)
```

### 4.2 Actual Passing Test Execution After Correction
Following the implementation of REV-01 and REV-02:

```text
RUN v2.1.9 /Users/aruzhanmedetkhan/Downloads/project 3

✓ src/lib/booking.test.ts (25 passed)
✓ src/lib/contract.test.ts (10 passed — includes T09 & T13)
✓ src/lib/requirements.test.ts (9 passed)
✓ src/lib/assignment06-task05.test.ts (17 passed — 13 for REV-01, 4 for REV-02)
✓ src/lib/roomFilters.test.ts (9 passed)
✓ src/lib/assignment06-regression.test.ts (8 passed)
✓ src/lib/explanation.test.ts (32 passed)
✓ src/App.test.tsx (10 passed)
✓ src/App.assignment06.test.tsx (2 passed)
✓ src/App.task05.test.tsx (1 passed)

Test Files  10 passed (10)
     Tests  123 passed (123)
  Duration  1.31s (tests 805ms)
```

---

## 5. Changed Files Summary

| File Path | Nature of Change | Purpose |
| :--- | :---: | :--- |
| [`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts) | Modified | Implemented `Number.isInteger()` validation in `validateTimeInputs()` and contract adapter; added non-finite guard in `minutesToHHMM()`. |
| [`src/lib/contract.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/contract.test.ts) | Modified | Added scenarios T09 (fractional start time) and T13 (exact 120-minute duration). |
| [`src/lib/assignment06-task05.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/assignment06-task05.test.ts) | Created | 17 regression tests covering REV-01 and REV-02 unit edge cases. |
| [`src/App.task05.test.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.task05.test.tsx) | Created | UI integration test confirming cleared input fields do not display `"NaN:NaN"`. |
| [`docs/assignment06/task04-common-tests.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task04-common-tests.md) | Modified | Updated common comparison table with T13, corrected T12 alternating protocol, and before/after defect results. |
| [`docs/assignment06/task05-code-review.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task05-code-review.md) | Created/Updated | Comprehensive code review report, evidence log, and verification record. |

---

## 6. Verification Commands and Actual Results

All four quality commands were executed post-correction:

1. **`npm run test`:** **PASS** — 10 test files, **123 passed / 123 total** (Duration: 1.31s).
2. **`npm run typecheck`:** **PASS** — Exit code 0 (0 errors).
3. **`npm run lint`:** **PASS** — Exit code 0 (0 lint errors; TypeScript 5.6.3 version notice logged).
4. **`npm run build`:** **PASS** — Exit code 0 (Built in 1.08s; production bundles in `dist/`).

---

## 7. Remaining Limitations & Blockers

1. **Appsmith External Inaccessibility (Unresolved Blocker):**  
   The external Appsmith application remains inaccessible in this automated environment. Its results remain cataloged as `NOT VERIFIED` until student manual testing is completed.
2. **Unused `@supabase/supabase-js` Dependency:**  
   Retained in `package.json` to adhere to prohibited dependency actions without explicit owner signoff.
3. **`toAttendeeCount()` Coercion:**  
   Attendee count input continues to coerce invalid values to 1 in filtering helpers.
4. **Visual Responsive Verification:**  
   Headless automated tests do not capture live graphical rendering on physical mobile viewports.

---

## 8. AI Usage Record

* **Prompt:** Assignment #06 Task #05 execution prompt authorizing implementation of REV-01 and REV-02 with regression tests, verification, and documentation.
* **Actions Taken:**
  * Created unit and UI regression tests before code modification.
  * Executed initial test run capturing 18 authentic test failures.
  * Implemented integer validation and `minutesToHHMM` sanitization in `src/lib/availability.ts`.
  * Added scenario T13 (120 minutes) and T09 (fractional minutes) to `src/lib/contract.test.ts`.
  * Executed all verification commands (123 tests passing, typecheck, lint, build).
  * Updated `task04-common-tests.md` and `task05-code-review.md`.
* **Findings:** Both defects resolved cleanly with zero regressions across pre-existing acceptance criteria.

---

## 9. Required Screenshot Instructions for Task #05

Capture the following screenshots for the Assignment #06 Task #05 submission:

1. **Failing Regression Tests Before Correction:**
   - Terminal view showing the initial execution of `npm run test` with 18 failing tests (including `rejects fractional startTime: 660.5` and `returns empty string for non-finite input: NaN`).
2. **Passing Regression Tests After Correction:**
   - Terminal view of `npm run test` showing all 10 test files passed and 123/123 tests passing.
3. **Production Code Corrections:**
   - Code editor view of [`src/lib/availability.ts:36-60`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L36-L60) showing the sanitized `minutesToHHMM()` and integer validation in `validateTimeInputs()`.
4. **Contract Adapter Correction:**
   - Code editor view of [`src/lib/availability.ts:116-130`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L116-L130) showing duration integer validation.
5. **Quality Verification (Typecheck, Lint, Build):**
   - Terminal view showing `npm run typecheck && npm run lint && npm run build` completing cleanly.
6. **Task #05 Documentation:**
   - Markdown view of [`docs/assignment06/task05-code-review.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task05-code-review.md).
