# Practice #12: Task #05 — Identical Test Execution Report

**Project:** Smart Campus Room Availability Checker  
**Role:** Software Quality Assurance Engineer  
**Date:** November 25, 2026  
**Test Suite:** Shared Contract Tests (`src/lib/contract.test.ts`) & Full Automated Suite  
**Common Baseline Data:**
- Campus Reference Clock: `currentTime = 540` ($09:00\text{ AM}$)
- Room A-204 Seed Bookings: `existingBookings = [{ start: 600, end: 660 }]` ($10:00\text{ AM} – 11:00\text{ AM}$)

---

## 1. Executive Summary

This report documents the execution of the **eight shared contract test scenarios (T1–T8)** specified in [`docs/practice12-common-contract.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/practice12-common-contract.md). 

All eight test scenarios were executed against the code-based implementation via the shared contract adapter `checkAvailabilityContract()` in [`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L94-L116).

### Summary Results:
* **Contract Tests (T1–T8):** **8 passed, 0 failed (100% pass rate)**.
* **Full Automated Test Suite:** **93 passed, 0 failed across 6 test suites (100% pass rate)**.
* **Status:** All eight scenarios strictly conform to the shared contract schema (`available`, `reasonCode`, and `message`).

---

## 2. Test Execution Results (T1–T8)

The table below details the input parameters, expected outcomes, observed outputs, evaluation status, and verification evidence for each scenario:

| Test ID | Scenario Name | Input Parameters | Expected Result | Observed Result | Status | Evidence / Assertions |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| **T1** | Valid Free Interval | `startTime: 660`<br/>`duration: 60`<br/>`roomBlocked: false`<br/>`currentTime: 540` | `available: true`<br/>`reasonCode: AVAILABLE`<br/>`message: "Available"` | `{ available: true, reasonCode: 'AVAILABLE', message: 'Available' }` | **PASS** | `src/lib/contract.test.ts:8-21`<br/>Exact object match confirmed. |
| **T2** | Overlapping Reservation | `startTime: 630`<br/>`duration: 60`<br/>`roomBlocked: false`<br/>`currentTime: 540` | `available: false`<br/>`reasonCode: OVERLAPS_EXISTING`<br/>`message: "Requested time overlaps an existing booking."` | `{ available: false, reasonCode: 'OVERLAPS_EXISTING', message: 'Requested time overlaps an existing booking.' }` | **PASS** | `src/lib/contract.test.ts:23-36`<br/>Rejection rule `start < b.end && end > b.start` verified. |
| **T3** | Blocked Room | `startTime: 660`<br/>`duration: 60`<br/>`roomBlocked: true`<br/>`currentTime: 540` | `available: false`<br/>`reasonCode: ROOM_BLOCKED`<br/>`message: "Room is blocked."` | `{ available: false, reasonCode: 'ROOM_BLOCKED', message: 'Room is blocked.' }` | **PASS** | `src/lib/contract.test.ts:38-51`<br/>Blocked flag priority verified. |
| **T4** | Zero-Minute Duration | `startTime: 660`<br/>`duration: 0`<br/>`roomBlocked: false`<br/>`currentTime: 540` | `available: false`<br/>`reasonCode: END_BEFORE_START`<br/>`message: "End time must be later than start time."` | `{ available: false, reasonCode: 'END_BEFORE_START', message: 'End time must be later than start time.' }` | **PASS** | `src/lib/contract.test.ts:53-66`<br/>`endTime = startTime` correctly triggers `!(end > start)`. |
| **T5** | Duration of 121 Minutes | `startTime: 660`<br/>`duration: 121`<br/>`roomBlocked: false`<br/>`currentTime: 540` | `available: false`<br/>`reasonCode: EXCEEDS_MAX_DURATION`<br/>`message: "Booking cannot exceed 120 minutes."` | `{ available: false, reasonCode: 'EXCEEDS_MAX_DURATION', message: 'Booking cannot exceed 120 minutes.' }` | **PASS** | `src/lib/contract.test.ts:68-81`<br/>120-minute cap boundary verified. |
| **T6** | Start Time in the Past | `startTime: 500`<br/>`duration: 60`<br/>`roomBlocked: false`<br/>`currentTime: 540` | `available: false`<br/>`reasonCode: START_BEFORE_NOW`<br/>`message: "Start time must be after the current time."` | `{ available: false, reasonCode: 'START_BEFORE_NOW', message: 'Start time must be after the current time.' }` | **PASS** | `src/lib/contract.test.ts:83-96`<br/>Past clock comparison `start <= currentTime` verified. |
| **T7** | Adjacent Non-Overlapping | `startTime: 541`<br/>`duration: 59`<br/>`roomBlocked: false`<br/>`currentTime: 540` | `available: true`<br/>`reasonCode: AVAILABLE`<br/>`message: "Available"` | `{ available: true, reasonCode: 'AVAILABLE', message: 'Available' }` | **PASS** | `src/lib/contract.test.ts:98-111`<br/>Ending at 600 touches start of 600–660 without overlap. |
| **T8** | Existing Bookings Immutability | `startTime: 660`<br/>`duration: 60`<br/>`roomBlocked: false`<br/>`existingBookings: [...]` | `available: true`<br/>`reasonCode: AVAILABLE`<br/>`existingBookings` unchanged | `{ available: true, reasonCode: 'AVAILABLE', message: 'Available' }`<br/>`bookings` deep equality verified | **PASS** | `src/lib/contract.test.ts:113-128`<br/>Original array snapshot preserved; length remains 1. |

---

## 3. Discrepancy & Input Comparison Analysis (Scenario T8)

### Analysis of T8 Test Parameters:
1. **Existing Automated Test (`contract.test.ts:113-128`):**  
   Evaluates immutability on an **approved booking** (`startTime: 660, duration: 60`).  
   - Output: `available: true`, `reasonCode: 'AVAILABLE'`.  
   - Verification: Confirms that valid booking checks do not alter the input array.
2. **Task #05 Specification (`startTime: 630, duration: 60`):**  
   Evaluates immutability on a **rejected overlapping booking** (`startTime: 630, duration: 60`).  
   - Evaluating this input through `checkAvailabilityContract()` yields:
     ```json
     {
       "available": false,
       "reasonCode": "OVERLAPS_EXISTING",
       "message": "Requested time overlaps an existing booking."
     }
     ```
   - Verification: The `existingBookings` array also remains completely unmodified (`[{ start: 600, end: 660 }]`), confirming that rejection paths also maintain strict data immutability.
3. **Discrepancy Resolution:** Both variants satisfy the core requirement of AC5 (data immutability). The engine never mutates input booking data under either successful or rejected evaluations.

---

## 4. Contract Schema Verification

Inspection of all eight test executions confirms that:
1. **Input Interface:** Every test passes the five contract fields (`startTime`, `duration`, `currentTime`, `roomBlocked`, and `existingBookings`).
2. **Output Interface:** Every return value contains the exact contract properties:
   - `available`: `boolean`
   - `reasonCode`: canonical domain `ReasonCode`
   - `message`: user-facing descriptive string
3. **No Legacy Field Leakage:** The contract adapter normalizes the internal `reason?: string` into a guaranteed `message: string` without leaking raw internal state.

---

## 5. Complete Automated Test Suite Results

The full project automated test suite was executed fresh on November 25, 2026:

```text
RUN v2.1.9 /Users/aruzhanmedetkhan/Downloads/project 3

✓ src/lib/booking.test.ts (25 tests)
✓ src/lib/contract.test.ts (8 tests)
✓ src/lib/requirements.test.ts (9 tests)
✓ src/lib/roomFilters.test.ts (9 tests)
✓ src/lib/explanation.test.ts (32 tests)
✓ src/App.test.tsx (10 tests)

Test Files  6 passed (6)
     Tests  93 passed (93)
  Duration  1.39s
```

* **Contract Test Suite:** 8 passed (100%).
* **Pre-existing Acceptance Test Suites:** 85 passed (100%).
* **Total Project Tests:** **93 passed, 0 failed**.
* **Discrepancies / Failures:** **0 failures**.

---

*This report is recorded in `docs/practice12-identical-tests.md` as empirical evidence for Practice #12.*
