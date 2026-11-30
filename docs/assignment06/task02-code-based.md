# Assignment #06: Task #02 — Code-Based Implementation Verification

**Project:** Smart Campus Room Availability Checker  
**Student:** Medetkhan Aruzhan  
**Date:** November 30, 2026  
**Status:** Completed  

---

## 1. Implementation Overview

The code-based implementation of the **Smart Campus Room Availability Checker** is a client-only single-page application built using **React 18**, **TypeScript 5**, **Vite 5**, and **Tailwind CSS 3**. 

The application enables university students to browse and filter fictional study rooms by attendee capacity and required equipment (Projector, Whiteboard, Computers), select a room, and check whether it is available for a requested reservation window against campus scheduling rules.

All availability calculations, validation rules, and time formatting execute deterministically in memory within the client browser. No backend services, external databases, or network API calls are involved, ensuring complete student privacy and deterministic behavior.

---

## 2. Application Architecture and File Responsibilities

The codebase demonstrates a modular architecture with strict separation between presentation, state orchestration, domain business rules, and mock data.

```mermaid
flowchart TD
    subgraph UI_Presentation [User Interface & Presentation Layer]
        App["App.tsx (Main Form Orchestrator & State)"]
        NF["NumberField.tsx (Numeric Input & Hint Display)"]
        RL["RoomList.tsx (Matching Rooms List)"]
        AR["AvailabilityResult.tsx (Status Card: Available/Unavailable)"]
        ES["ExplainSection.tsx (AI Explanation Display)"]
    end

    subgraph Domain_Validation [Validation & Business Logic Layer]
        RF["roomFilters.ts (Capacity & Equipment Filtering)"]
        AV["availability.ts (Booking Rules & checkAvailability Engine)"]
        AC["availability.ts: checkAvailabilityContract (Adapter)"]
    end

    subgraph Data_Layer [Data & Modeling Layer]
        RD["rooms.ts (Fictional Rooms, Seed Bookings, Equipment)"]
        EX["explanation.ts (Templates & Fallback Engine)"]
    end

    App --> NF
    App --> RL
    App --> AR
    App --> ES
    App --> RF
    App --> AV
    App --> RD
    App --> EX
    AV --> AC
```

### File Responsibility Matrix

| Architectural Role | File Path | Primary Function & Key Exports |
| :--- | :--- | :--- |
| **User Input** | [`src/App.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.tsx#L25-L36)<br/>[`src/components/NumberField.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/NumberField.tsx#L28-L36)<br/>[`src/components/RoomList.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/RoomList.tsx#L18-L51) | Manages React form state (`startTime`, `endTime`, `currentTime`, `attendees`, `requiredEquipment`, `selectedRoomId`). `NumberField` handles numeric input without silent auto-coercion, and `RoomList` provides room selection buttons. |
| **Input Validation** | [`src/components/NumberField.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/NumberField.tsx#L34)<br/>[`src/lib/availability.ts:43-56`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L43-L56) | Converts empty strings to `NaN` instead of `0`. `validateTimeInputs()` checks for `Number.isNaN`, `!Number.isFinite`, and range boundaries ($0 \le \text{time} \le 1440$), returning `BLANK_INPUT` or `OUT_OF_RANGE`. |
| **Business Rules** | [`src/lib/availability.ts:58-89`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L58-L89)<br/>[`src/lib/roomFilters.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/roomFilters.ts#L8-L26) | Pure domain logic: `checkAvailability()` enforces ordering ($\text{end} > \text{start}$), reference clock precedence ($\text{start} > \text{currentTime}$), 120-minute cap, maintenance lockout (`roomBlocked`), and overlap collision detection. `filterRooms()` filters by group size and equipment. |
| **Room Data** | [`src/lib/rooms.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/rooms.ts#L12-L47) | Defines static, immutable fictional rooms (`A-204`, `B-105`, `C-301`, `D-102`), equipment categories, and fictional seed bookings. |
| **Availability Results** | [`src/components/AvailabilityResult.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/AvailabilityResult.tsx#L12-L42) | Renders the result card: Emerald badge with check icon for "Available", or Rose badge with X icon for "Unavailable" with explicit rejection reason text. |
| **Error Handling** | [`src/lib/availability.ts:48, 52, 66, 70, 74, 78, 83`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L48)<br/>[`src/App.tsx:69, 105-111`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.tsx#L69) | Returns structured `{ available: false, reason, reasonCode }` objects without throwing unhandled exceptions. `App.tsx` handles guard clauses when no room is selected and wraps explanation logic in fallback handlers. |

---

## 3. Separation of Responsibilities Verification

Code inspection confirms clean separation across three foundational layers:

1. **User Interface Layer:**  
   UI components (`App.tsx`, `NumberField.tsx`, `RoomList.tsx`, `AvailabilityResult.tsx`) strictly handle presentation, user interactions, and local state. They do not calculate room availability or mutate booking data directly.
2. **Input Validation Layer:**  
   User input parsing occurs at the UI boundary (`NumberField` converts empty text to `NaN`), followed by pre-rule validation in `validateTimeInputs()` before any booking rule is evaluated.
3. **Domain Business Logic Layer:**  
   `checkAvailability()` in `src/lib/availability.ts` is a pure function. It accepts an input object, performs read-only checks, and returns a deterministic result. It has zero dependencies on React, the DOM, or browser storage.

---

## 4. Verification Against Task #01 Acceptance Criteria & Shared Contract

| Criterion | Requirement Summary | Implementation Evidence in Codebase | Status |
| :--- | :--- | :--- | :---: |
| **AC1** | $0 \le \text{start}, \text{end} \le 1440$, $\text{end} > \text{start}$, $\text{start} > \text{currentTime}$ | Enforced in [`src/lib/availability.ts:51-70`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L51-L70). Verified by 25 tests in `booking.test.ts` and 8 tests in `assignment06-regression.test.ts`. | **PASS** |
| **AC2** | Session duration $\le 120$ min; exactly 120 allowed | Enforced by `if (end - start > MAX_DURATION)` returning `EXCEEDS_MAX_DURATION` ([`src/lib/availability.ts:73`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L73)). | **PASS** |
| **AC3** | Blocked room lockout (`roomBlocked == true`) | Enforced by `if (roomBlocked)` returning `ROOM_BLOCKED` ([`src/lib/availability.ts:77`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L77)). | **PASS** |
| **AC4** | Conflict rejection; touching edges allowed | Enforced by `start < booking.end && end > booking.start` ([`src/lib/availability.ts:82`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L82)). | **PASS** |
| **AC5** | Immutability of bookings and constants | Read-only loops over `bookings`; constants are `export const`. Verified by test scenario T8. | **PASS** |
| **AC6** | Clear input error feedback; responsive layout | Blank/NaN inputs yield `BLANK_INPUT`; out-of-range yields `OUT_OF_RANGE`. UI uses `sm:` Tailwind breakpoints. | **PASS** *(Visual mobile check pending)* |
| **T1–T8** | Practice #12 canonical shared contract scenarios | Fully verified against `checkAvailabilityContract()` in [`src/lib/contract.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/contract.test.ts). | **PASS** *(8/8 passed)* |

---

## 5. Mapping Between React Start/End Format and Common Start/Duration Contract

The user interface and the shared low-code contract use slightly different time parameters:
* **React UI:** Prompts for `startTime` and `endTime` (e.g., $660$ and $720$, representing 11:00 to 12:00).
* **Common Contract:** Specifies `startTime` and `duration` (e.g., $660$ and $60$).

### Compatibility Adapter (`checkAvailabilityContract`)

In [`src/lib/availability.ts:109-127`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L109-L127), a compatibility adapter seamlessly maps the duration model to the authoritative start/end engine:

```typescript
export function checkAvailabilityContract(
  input: ContractAvailabilityInput,
): ContractAvailabilityOutput {
  const { startTime, duration, currentTime, roomBlocked, existingBookings } = input;
  const endTime = startTime + duration;
  const res = checkAvailability({
    currentTime,
    startTime,
    endTime,
    roomBlocked,
    existingBookings,
  });

  return {
    available: res.available,
    reasonCode: res.reasonCode ?? 'UNKNOWN_REASON',
    message: res.reason ?? (res.available ? 'Available' : 'Unavailable'),
  };
}
```

### Behavioral Equivalence:
1. **Zero / Negative Duration:** $\text{duration} \le 0 \implies \text{endTime} \le \text{startTime}$, correctly triggering `END_BEFORE_START`.
2. **Excessive Duration:** $\text{duration} = 121 \implies \text{endTime} - \text{startTime} = 121$, correctly triggering `EXCEEDS_MAX_DURATION`.
3. **Response Normalization:** Adapts the optional `reason?: string` into a guaranteed `message: string`.

---

## 6. Verification of Fictional Data and No Real Bookings

Code inspection confirms:
1. **Static Mock Data:** All study rooms and existing reservations are declared as in-memory constants in [`src/lib/rooms.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/rooms.ts#L14-L47). No real campus rooms, user identities, or real schedules exist.
2. **No Data Creation or Mutation:** Clicking "Check Availability" only evaluates availability in memory and updates React component state (`setResult(...)` in [`src/App.tsx:70`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.tsx#L70)). It does **not** push new bookings to the room array, does not write to local storage, and makes no network requests.
3. **Zero Backend Connectivity:** No API endpoints, WebSockets, or database clients are instantiated or invoked.

---

## 7. Instructions for Launching and Manually Demonstrating the Application

Because long-running interactive dev servers are restricted by automated agent policy (`Do not run npm run dev` in `AGENTS.md`), launch and demonstrate the application directly in your local terminal:

### 7.1 Launch Commands

Open your local terminal in the project directory:

```bash
# Option A: Interactive Development Mode
npm run dev
# Then open: http://localhost:5173

# Option B: Production Preview Mode (built dist/ files)
npm run build
npm run preview
# Then open: http://localhost:4173
```

### 7.2 Step-by-Step Manual Demonstration Script

1. **Demonstrate Room Filtering & Selection:**
   * Set "Number of attendees" to `4`.
   * Check "Projector" and "Whiteboard".
   * Verify that **Study Room A-204** is displayed and selectable.
   * Click on **Study Room A-204** to select it.
2. **Demonstrate Valid Approved Booking (Scenario T1):**
   * Reference clock `currentTime`: `540` (09:00 AM).
   * Start time: `660` (11:00 AM).
   * End time: `720` (12:00 PM).
   * Click **Check Availability**.
   * *Expected Result:* Emerald green card displays **"Available"** with checkmark icon.
3. **Demonstrate Overlapping Conflict (Scenario T2):**
   * Change Start time to `630` (10:30 AM), keeping End time at `690` (11:30 AM).
   * Click **Check Availability**.
   * *Expected Result:* Rose red card displays **"Unavailable"** with reason: *"Requested time overlaps an existing booking."*
4. **Demonstrate Blocked Room Lockout (Scenario T3):**
   * Set attendees to `6` and select **Study Room D-102** (which is marked as blocked).
   * Set Start time to `660` and End time to `720`.
   * Click **Check Availability**.
   * *Expected Result:* Rose red card displays **"Unavailable"** with reason: *"Room is blocked."*
5. **Demonstrate Duration Limit Enforcement (Scenario T5):**
   * Select **Study Room A-204**.
   * Set Start time to `660` and End time to `781` (duration = 121 minutes).
   * Click **Check Availability**.
   * *Expected Result:* Rose red card displays **"Unavailable"** with reason: *"Booking cannot exceed 120 minutes."*
6. **Demonstrate Past Start Time Rejection (Scenario T6):**
   * Set Start time to `500` (08:20 AM), which is before current time ($540$).
   * Click **Check Availability**.
   * *Expected Result:* Rose red card displays **"Unavailable"** with reason: *"Start time must be after the current time."*
7. **Demonstrate Blank Input Error Handling:**
   * Backspace/delete the Start time field completely.
   * Click **Check Availability**.
   * *Expected Result:* Rose red card displays **"Unavailable"** with reason: *"Enter a value for every time field."*

---

## 8. Actual Verification Results

All automated verification commands were executed from the project root:

| Command | Status | Output Summary |
| :--- | :---: | :--- |
| `npm run test` | **PASS** | **103 passed / 103 total** across 8 test suites (Duration: 1.41s).<br/>• `src/lib/booking.test.ts` (25 passed)<br/>• `src/lib/contract.test.ts` (8 passed)<br/>• `src/lib/requirements.test.ts` (9 passed)<br/>• `src/lib/roomFilters.test.ts` (9 passed)<br/>• `src/lib/assignment06-regression.test.ts` (8 passed)<br/>• `src/lib/explanation.test.ts` (32 passed)<br/>• `src/App.test.tsx` (10 passed)<br/>• `src/App.assignment06.test.tsx` (2 passed) |
| `npm run typecheck` | **PASS** | `tsc --noEmit -p tsconfig.app.json` — **0 TypeScript errors**. |
| `npm run lint` | **PASS** | `eslint .` — **0 lint errors** (TypeScript 5.6.3 compatibility notice logged). |
| `npm run build` | **PASS** | `vite build` — **Built in 937ms**, 1576 modules transformed, `dist/` output verified. |

---

## 9. Confirmed Implementation Limitations & Contract Inconsistencies

The following limitations and contract inconsistencies are confirmed in the code-based implementation and recorded for Task #05:

1. **Integer Validation Inconsistency:**
   * *Observation:* The common contract specifies integer minutes ($0–1440$). However, `validateTimeInputs()` in [`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts) checks `!Number.isFinite(time)` and range bounds, but does not check `Number.isInteger(time)`.
   * *Impact:* Non-integer floating point numbers (e.g., `600.5`) pass validation. While UI time hints round numbers using `Math.round()`, raw non-integer values are not rejected by the domain validator.
2. **End-of-Day Overflow with Duration:**
   * *Observation:* When calculating $\text{endTime} = \text{startTime} + \text{duration}$, if $\text{startTime} = 1400$ and $\text{duration} = 60$, $\text{endTime} = 1460$. This triggers `OUT_OF_RANGE` rather than `EXCEEDS_MAX_DURATION`.
3. **Pending Visual Responsive Verification:**
   * *Observation:* While Tailwind CSS responsive classes (`sm:`) are implemented across the UI, visual layout behavior at $375\text{px}$ (mobile) and $1440\text{px}$ (desktop) has not been verified with automated browser screenshot tests.
4. **Dormant Dependency:**
   * *Observation:* `@supabase/supabase-js` is listed in `package.json`, but no database connection is configured or utilized in the application.

---

## 10. Distinction Between Existing Functionality and New Work

* **Existing Functionality (Prior Work):**
  * React single-page application structure, Tailwind CSS styling, and component hierarchy.
  * Domain rules engine `checkAvailability()` in `src/lib/availability.ts`.
  * Pre-existing baseline bug fixes (R01 `currentTime` validation and R02 `24:00` endpoint formatting).
  * Compatibility adapter `checkAvailabilityContract()` and test suite `contract.test.ts` (added during Practice #12).
* **New Work Performed During Task #02:**
  * Completed formal architectural inspection and mapped file responsibilities.
  * Verified separation of concerns across UI, validation, and domain logic.
  * Documented the start/end vs. start/duration contract mapping.
  * Formulated the manual application demonstration script and launch procedures.
  * Executed the full automated quality verification suite (103 tests, typecheck, lint, build).
  * Cataloged confirmed limitations and inconsistencies for Task #05 in `docs/assignment06/task02-code-based.md`.
  * *Zero application source code, tests, or dependencies were modified.*

---

## 11. Required Screenshot Instructions for Task #02

Capture the following screenshots to substantiate Task #02 in your submission report:

1. **Architecture & Logic Code Inspection:**
   * **File:** [`src/lib/availability.ts:58-89`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L58-L89)
   * **Captures:** The pure domain function `checkAvailability()` demonstrating business rule evaluation.
2. **Contract Adapter Code Inspection:**
   * **File:** [`src/lib/availability.ts:109-127`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L109-L127)
   * **Captures:** `checkAvailabilityContract()` showing duration-to-endTime mapping and output normalization.
3. **Automated Verification Suite Execution:**
   * **Command:** `npm run test`
   * **Captures:** Terminal output showing all 8 test files passed and 103/103 tests passing.
4. **Static Typecheck, Lint, and Build Execution:**
   * **Command:** `npm run typecheck && npm run lint && npm run build`
   * **Captures:** Zero TypeScript errors, clean ESLint execution, and successful Vite production build.
5. **Manual Application Demonstration (Browser):**
   * **Browser View:** Run `npm run dev` in your local terminal and navigate to `http://localhost:5173`.
   * **Captures:** A screenshot of the UI showing Study Room A-204 selected with green "Available" result card (Scenario T1: 11:00–12:00).
6. **Task #02 Documentation:**
   * **File View:** `docs/assignment06/task02-code-based.md` opened in editor or rendered markdown preview.
