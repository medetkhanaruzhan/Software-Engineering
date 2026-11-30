# Assignment #06: Task #04 — Common Test Suite Execution & Comparison

**Project:** Smart Campus Room Availability Checker  
**Student:** Medetkhan Aruzhan  
**Date:** November 30, 2026  
**Status:** Completed (React Verified / Appsmith Pending Manual Execution)  
**Execution Environment:** macOS 15.1.1 (Darwin arm64), Node.js v24.13.1, Vitest v2.1.9  

---

## 1. Test Suite Objectives and Requirement Coverage

The common test suite evaluates both implementations against the shared requirements contract. The suite includes the eight canonical scenarios (**T1–T8**) established in Practice #12, alongside five supplemental scenarios (**T09–T13**) to exhaustively verify the official Assignment #06 requirements:

1. **Normal Behavior:** Free intervals (T1), adjacent touching non-overlapping intervals (T7).
2. **Boundary Conditions:** Zero duration (T4), maximum allowable 120-minute cap (T13: exactly 120 minutes), 121-minute exceeding duration (T5), and adjacent touching edge (T7).
3. **Invalid Inputs:** Start time in the past (T6), negative/exceeding reference clock (T10), blank/NaN input fields (T11), and fractional minutes (T09).
4. **Blocked Rooms:** Operational maintenance lockout (T3).
5. **Booking Conflicts:** Overlapping existing reservations (T2).
6. **Repeated Operations:** Sequential repeated checks using an alternating sequence (T12).
7. **Data Immutability:** Ensuring input booking arrays and constants remain unmodified across checks (T8, T12).
8. **Clear Error Feedback:** Ensuring explicit human-readable messages accompany each rejection code without silent corrections.

---

## 2. Common Comparison Table (React vs. Appsmith)

> [!IMPORTANT]
> **External Verification Blocker Notice:**  
> The external Appsmith application is currently inaccessible to the automated agent environment. In accordance with Task #04 and Task #05 instructions, **Appsmith actual results are recorded as `NOT VERIFIED`** pending current manual testing evidence. Historical Practice #12 results are not substituted as current results.

| Test ID | AC Ref | Input Parameters | Expected Result (Contract) | Actual React Result (Before Fix) | Actual React Result (After Fix) | React Status | Actual Appsmith Result | Appsmith Status | Evidence Reference |
| :---: | :---: | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **T1** | AC1<br/>AC2 | `clock: 540`<br/>`start: 660`<br/>`dur: 60` (`end: 720`)<br/>`blocked: false` | `available: true`<br/>`reasonCode: AVAILABLE`<br/>`message: "Available"` | `{ available: true, reasonCode: 'AVAILABLE', message: 'Available' }` | `{ available: true, reasonCode: 'AVAILABLE', message: 'Available' }` | **PASS** | `NOT VERIFIED` | `NOT VERIFIED` | `src/lib/contract.test.ts:8-21` |
| **T2** | AC4 | `clock: 540`<br/>`start: 630`<br/>`dur: 60` (`end: 690`)<br/>`blocked: false` | `available: false`<br/>`reasonCode: OVERLAPS_EXISTING`<br/>`message: "Requested time overlaps an existing booking."` | `{ available: false, reasonCode: 'OVERLAPS_EXISTING', message: 'Requested time overlaps an existing booking.' }` | `{ available: false, reasonCode: 'OVERLAPS_EXISTING', message: 'Requested time overlaps an existing booking.' }` | **PASS** | `NOT VERIFIED` | `NOT VERIFIED` | `src/lib/contract.test.ts:23-36` |
| **T3** | AC3 | `clock: 540`<br/>`start: 660`<br/>`dur: 60` (`end: 720`)<br/>`blocked: true` | `available: false`<br/>`reasonCode: ROOM_BLOCKED`<br/>`message: "Room is blocked."` | `{ available: false, reasonCode: 'ROOM_BLOCKED', message: 'Room is blocked.' }` | `{ available: false, reasonCode: 'ROOM_BLOCKED', message: 'Room is blocked.' }` | **PASS** | `NOT VERIFIED` | `NOT VERIFIED` | `src/lib/contract.test.ts:38-51` |
| **T4** | AC1<br/>AC2 | `clock: 540`<br/>`start: 660`<br/>`dur: 0` (`end: 660`)<br/>`blocked: false` | `available: false`<br/>`reasonCode: END_BEFORE_START`<br/>`message: "End time must be later than start time."` | `{ available: false, reasonCode: 'END_BEFORE_START', message: 'End time must be later than start time.' }` | `{ available: false, reasonCode: 'END_BEFORE_START', message: 'End time must be later than start time.' }` | **PASS** | `NOT VERIFIED` | `NOT VERIFIED` | `src/lib/contract.test.ts:53-66` |
| **T5** | AC2 | `clock: 540`<br/>`start: 660`<br/>`dur: 121` (`end: 781`)<br/>`blocked: false` | `available: false`<br/>`reasonCode: EXCEEDS_MAX_DURATION`<br/>`message: "Booking cannot exceed 120 minutes."` | `{ available: false, reasonCode: 'EXCEEDS_MAX_DURATION', message: 'Booking cannot exceed 120 minutes.' }` | `{ available: false, reasonCode: 'EXCEEDS_MAX_DURATION', message: 'Booking cannot exceed 120 minutes.' }` | **PASS** | `NOT VERIFIED` | `NOT VERIFIED` | `src/lib/contract.test.ts:68-81` |
| **T6** | AC1 | `clock: 540`<br/>`start: 500`<br/>`dur: 60` (`end: 560`)<br/>`blocked: false` | `available: false`<br/>`reasonCode: START_BEFORE_NOW`<br/>`message: "Start time must be after the current time."` | `{ available: false, reasonCode: 'START_BEFORE_NOW', message: 'Start time must be after the current time.' }` | `{ available: false, reasonCode: 'START_BEFORE_NOW', message: 'Start time must be after the current time.' }` | **PASS** | `NOT VERIFIED` | `NOT VERIFIED` | `src/lib/contract.test.ts:83-96` |
| **T7** | AC1<br/>AC4 | `clock: 540`<br/>`start: 541`<br/>`dur: 59` (`end: 600`)<br/>`blocked: false` | `available: true`<br/>`reasonCode: AVAILABLE`<br/>`message: "Available"` | `{ available: true, reasonCode: 'AVAILABLE', message: 'Available' }` | `{ available: true, reasonCode: 'AVAILABLE', message: 'Available' }` | **PASS** | `NOT VERIFIED` | `NOT VERIFIED` | `src/lib/contract.test.ts:98-111` |
| **T8** | AC5 | `clock: 540`<br/>`start: 660`<br/>`dur: 60`<br/>Inspect bookings array | `available: true`<br/>`bookings` unmodified: length 1, `[{ start: 600, end: 660 }]` | `{ available: true, reasonCode: 'AVAILABLE' }`<br/>`bookings` length 1 unchanged | `{ available: true, reasonCode: 'AVAILABLE' }`<br/>`bookings` length 1 unchanged | **PASS** | `NOT VERIFIED` | `NOT VERIFIED` | `src/lib/contract.test.ts:113-128` |
| **T09** | AC6 | `clock: 540`<br/>`start: 660.5`<br/>`dur: 60` (`end: 720.5`)<br/>`blocked: false` | `available: false`<br/>`reasonCode: OUT_OF_RANGE`<br/>`message: "Times must be whole numbers between 0 and 1440 minutes."` | `{ available: true, reasonCode: 'AVAILABLE', message: 'Available' }`<br/>*(Defect REV-01: FAIL)* | `{ available: false, reasonCode: 'OUT_OF_RANGE', message: 'Times must be whole numbers between 0 and 1440 minutes.' }` | **PASS**<br/>*(Fixed)* | `NOT VERIFIED` | `NOT VERIFIED` | `src/lib/contract.test.ts:130-144`<br/>`src/lib/assignment06-task05.test.ts` |
| **T10** | AC1<br/>AC6 | `clock: -1`<br/>`start: 660`<br/>`dur: 60` (`end: 720`)<br/>`blocked: false` | `available: false`<br/>`reasonCode: OUT_OF_RANGE`<br/>`message: "Times must be between 0 and 1440 minutes."` | `{ available: false, reasonCode: 'OUT_OF_RANGE', message: 'Times must be between 0 and 1440 minutes.' }` | `{ available: false, reasonCode: 'OUT_OF_RANGE', message: 'Times must be between 0 and 1440 minutes.' }` | **PASS** | `NOT VERIFIED` | `NOT VERIFIED` | `src/lib/assignment06-regression.test.ts:5-8` |
| **T11** | AC6 | `clock: 540`<br/>`start: NaN`<br/>`dur: 60`<br/>`blocked: false` | `available: false`<br/>`reasonCode: BLANK_INPUT`<br/>`message: "Enter a value for every time field."` | `{ available: false, reasonCode: 'BLANK_INPUT', message: 'Enter a value for every time field.' }` | `{ available: false, reasonCode: 'BLANK_INPUT', message: 'Enter a value for every time field.' }` | **PASS** | `NOT VERIFIED` | `NOT VERIFIED` | `src/lib/assignment06-regression.test.ts:10-13` |
| **T12** | AC5 | 5 sequential alternating checks (T1 $\rightarrow$ T2 $\rightarrow$ T1 $\rightarrow$ T2 $\rightarrow$ T1) | Identical outputs on every run; bookings unmodified | Consistent outputs across 5 runs; bookings length 1 | Consistent outputs across 5 runs; bookings length 1 | **PASS** | `NOT VERIFIED` | `NOT VERIFIED` | Execution protocol section 4 |
| **T13** | AC2 | `clock: 540`<br/>`start: 660`<br/>`dur: 120` (`end: 780`)<br/>`blocked: false` | `available: true`<br/>`reasonCode: AVAILABLE`<br/>`message: "Available"` | `{ available: true, reasonCode: 'AVAILABLE', message: 'Available' }` | `{ available: true, reasonCode: 'AVAILABLE', message: 'Available' }` | **PASS** | `NOT VERIFIED` | `NOT VERIFIED` | `src/lib/contract.test.ts:146-160` |

---

## 3. Investigation of Edge Case Inputs in React Implementation

### 3.1 Fractional Minutes (Scenario T09 & Defect REV-01)
* **Before Fix Behavior:**  
  `checkAvailabilityContract({ startTime: 660.5, duration: 60, ... })` returned:
  ```json
  { "available": true, "reasonCode": "AVAILABLE", "message": "Available" }
  ```
  *Defect Analysis:* `validateTimeInputs()` in `availability.ts` checked finiteness but omitted `Number.isInteger()`, allowing fractional numbers to be falsely approved.
* **After Fix Behavior:**  
  Following correction REV-01, passing non-integer values returns:
  ```json
  {
    "available": false,
    "reasonCode": "OUT_OF_RANGE",
    "message": "Times must be whole numbers between 0 and 1440 minutes."
  }
  ```
  Verified by `src/lib/contract.test.ts` (T09) and 13 parameterized tests in `src/lib/assignment06-task05.test.ts`.

### 3.2 Invalid Reference Clock (Scenario T10)
* **Observed React Behavior:**  
  `currentTime: -1` and `1441` are rejected with `OUT_OF_RANGE` and `"Times must be between 0 and 1440 minutes."`

### 3.3 Blank Inputs (Scenario T11)
* **Observed React Behavior:**  
  `startTime: NaN` and `duration: NaN` are rejected with `BLANK_INPUT` and `"Enter a value for every time field."`

---

## 4. Corrected Data Immutability Protocol (Scenario T12)

### 4.1 Idempotence vs. True Data Immutability
* **Functional Idempotence:** Simply receiving identical outputs across multiple calls (e.g. alternating `true` and `false`) demonstrates that the function is deterministic and does not rely on mutable internal counters.
* **True Data Immutability:** Proving that the underlying data source (`existingBookings` array in memory) and global constants (`EXISTING_BOOKING`, `MAX_DURATION`, `MINUTES_IN_DAY`) are not mutated in place.

### 4.2 Standardized Alternating Protocol (T12)
Both React and Appsmith must execute the exact alternating 5-run sequence using benchmark room A-204 data (`currentTime = 540`, `existingBookings = [{ start: 600, end: 660 }]`):

```typescript
const bookings = [{ start: 600, end: 660 }];
const snapshot = JSON.stringify(bookings);

// 1. Run 1: Scenario T1 (Valid Free) -> Expect AVAILABLE
const r1 = checkAvailabilityContract({ startTime: 660, duration: 60, currentTime: 540, roomBlocked: false, existingBookings: bookings });
// 2. Run 2: Scenario T2 (Overlap) -> Expect OVERLAPS_EXISTING
const r2 = checkAvailabilityContract({ startTime: 630, duration: 60, currentTime: 540, roomBlocked: false, existingBookings: bookings });
// 3. Run 3: Scenario T1 (Valid Free) -> Expect AVAILABLE
const r3 = checkAvailabilityContract({ startTime: 660, duration: 60, currentTime: 540, roomBlocked: false, existingBookings: bookings });
// 4. Run 4: Scenario T2 (Overlap) -> Expect OVERLAPS_EXISTING
const r4 = checkAvailabilityContract({ startTime: 630, duration: 60, currentTime: 540, roomBlocked: false, existingBookings: bookings });
// 5. Run 5: Scenario T1 (Valid Free) -> Expect AVAILABLE
const r5 = checkAvailabilityContract({ startTime: 660, duration: 60, currentTime: 540, roomBlocked: false, existingBookings: bookings });

// Verify Immutability
const postCheck = JSON.stringify(bookings);
const isUnchanged = (snapshot === postCheck); // Returns true
```
* **Execution Verification:**
  - Run 1: `AVAILABLE` (`available: true`)
  - Run 2: `OVERLAPS_EXISTING` (`available: false`)
  - Run 3: `AVAILABLE` (`available: true`)
  - Run 4: `OVERLAPS_EXISTING` (`available: false`)
  - Run 5: `AVAILABLE` (`available: true`)
  - Post-check `bookings`: Length remains 1; elements strictly `[{ start: 600, end: 660 }]`.

---

## 5. Execution Timing Comparison

| Environment | Scope | Automated Execution Time | Process / Setup Time | Total Suite Time |
| :--- | :--- | :---: | :---: | :---: |
| **React + TypeScript (Vitest)** | Canonical contract suite (T1–T8, T09, T13) | **2 ms** | 306 ms | **308 ms** |
| **React + TypeScript (Vitest)** | Full automated test suite (123 tests, 10 files) | **805 ms** | 505 ms | **1.31 s** |
| **Appsmith (Low-Code)** | Manual test suite (T1–T13) | N/A (no CLI runner) | — | *Pending User Execution* (~5–10 min estimated) |

---

## 6. Manual Appsmith Testing Guide

To obtain current empirical evidence for the low-code implementation, open your Appsmith application in preview mode and execute each test scenario using the exact inputs below:

| Test ID | Current Time | Start Time | Duration | Equiv. React End | Blocked Switch | Expected Status | Expected Reason Code | Expected Visible Message | Screenshot Instructions |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **T1** | `540` | `660` | `60` | `720` | `OFF` (`false`) | `AVAILABLE` | `AVAILABLE` | "Available" | Screenshot result card showing green "AVAILABLE" |
| **T2** | `540` | `630` | `60` | `690` | `OFF` (`false`) | `UNAVAILABLE` | `OVERLAPS_EXISTING` | "Requested time overlaps an existing booking." | Screenshot result card showing red "UNAVAILABLE" (Overlap) |
| **T3** | `540` | `660` | `60` | `720` | `ON` (`true`) | `UNAVAILABLE` | `ROOM_BLOCKED` | "Room is blocked." | Screenshot switch ON with red "Room is blocked" card |
| **T4** | `540` | `660` | `0` | `660` | `OFF` (`false`) | `UNAVAILABLE` | `END_BEFORE_START` | "End time must be later than start time." | Screenshot duration `0` with "End time must be later than start time" |
| **T5** | `540` | `660` | `121` | `781` | `OFF` (`false`) | `UNAVAILABLE` | `EXCEEDS_MAX_DURATION` | "Booking cannot exceed 120 minutes." | Screenshot duration `121` with "Booking cannot exceed 120 minutes" |
| **T6** | `540` | `500` | `60` | `560` | `OFF` (`false`) | `UNAVAILABLE` | `START_BEFORE_NOW` | "Start time must be after the current time." | Screenshot start `500` with "Start time must be after current time" |
| **T7** | `540` | `541` | `59` | `600` | `OFF` (`false`) | `AVAILABLE` | `AVAILABLE` | "Available" | Screenshot adjacent booking ending at 600 showing "AVAILABLE" |
| **T8** | `540` | `660` | `60` | `720` | `OFF` (`false`) | `AVAILABLE` | `AVAILABLE` | "Available" | Run T1 twice; check browser console to confirm array has 1 item |
| **T09** | `540` | `660.5` | `60` | `720.5` | `OFF` (`false`) | `UNAVAILABLE` | `OUT_OF_RANGE` | Note if Appsmith rejects or truncates decimal | Screenshot Appsmith behavior with decimal start time |
| **T10** | `-1` | `660` | `60` | `720` | `OFF` (`false`) | `UNAVAILABLE` | `OUT_OF_RANGE` | "Times must be between 0 and 1440 minutes." | Screenshot negative clock with "Times must be between 0 and 1440" |
| **T11** | `540` | *(empty)* | `60` | — | `OFF` (`false`) | `UNAVAILABLE` | `BLANK_INPUT` | "Enter a value for every time field." | Screenshot empty Start Time input with blank input error |
| **T12** | `540` | Alternating | Alternating | — | `OFF` (`false`) | Alternating | Alternating | Execute T1 $\rightarrow$ T2 $\rightarrow$ T1 $\rightarrow$ T2 $\rightarrow$ T1 | Screenshot 5th run showing unchanged result |
| **T13** | `540` | `660` | `120` | `780` | `OFF` (`false`) | `AVAILABLE` | `AVAILABLE` | "Available" | Screenshot duration `120` displaying green "AVAILABLE" |

---

## 7. AI Usage Record

* **Prompt:** Assignment #06 Task #04 and Task #05 prompts requesting test plan refinement, inclusion of T13, corrected T12 alternating protocol, timing comparison, and immutability documentation.
* **Actions Taken:**
  * Updated `src/lib/contract.test.ts` with T09 and T13 scenarios.
  * Executed the contract suite and full automated suite before and after defect fixes.
  * Measured exact automated execution times (2 ms test time for contract suite; 805 ms for full suite).
  * Documented the standardized alternating protocol for T12.
  * Created and updated `docs/assignment06/task04-common-tests.md`.
* **Findings:**
  * Scenario T13 confirmed valid operation at the 120-minute upper boundary.
  * Scenario T09 confirmed defect resolution: fractional minutes are rejected with `OUT_OF_RANGE`.
  * Appsmith results remain cataloged as `NOT VERIFIED` due to external inaccessibility.

---

## 8. Minimal Screenshot Checklist for Task #04

1. **Automated Contract Suite Execution (T1–T8, T09, T13):**
   - Terminal output of `npx vitest run src/lib/contract.test.ts` showing 10/10 tests passing in 308ms.
2. **Supplemental Regression Suite Execution:**
   - Terminal output of `npx vitest run src/lib/assignment06-task05.test.ts` showing 17/17 tests passing.
3. **Appsmith Manual Execution (Scenario T1):**
   - Appsmith preview showing Start: `660`, Duration: `60` with green **"AVAILABLE"** banner.
4. **Appsmith Manual Execution (Scenario T2):**
   - Appsmith preview showing Start: `630`, Duration: `60` with red **"UNAVAILABLE"** banner (Overlap).
5. **Appsmith Manual Execution (Scenario T13):**
   - Appsmith preview showing Start: `660`, Duration: `120` with green **"AVAILABLE"** banner.
