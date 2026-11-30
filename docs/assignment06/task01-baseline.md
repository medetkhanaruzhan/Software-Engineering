# Assignment #06: Task #01 — Baseline and Requirements

**Project:** Smart Campus Room Availability Checker  
**Student:** Medetkhan Aruzhan  
**Date:** November 30, 2026  
**Status:** Completed  

---

## 1. Project Identification and Scope

* **Application Name:** Smart Campus Room Availability Checker
* **Target Users:** University students seeking study or collaboration spaces on campus.
* **Problem Addressed:** Students struggle to quickly identify available campus study spaces that accommodate their group size, provide necessary equipment (e.g., projectors, whiteboards, computers), and conform to campus booking policies without schedule conflicts.
* **Core Feature:** Room filtering and deterministic availability checking against campus operating hours, duration restrictions, room maintenance locks, and existing reservations using a manually supplied reference clock and fictional booking data.
* **System Scope:**
  * Client-side single-page application (SPA).
  * No backend server, no user authentication, and no database persistence.
  * All room records, equipment inventories, and existing schedules are strictly fictional mock data.
  * The availability engine operates deterministically in memory within the client browser.
* **Assignment PDF Accessibility Statement:**  
  * *Verification Status:* The official Assignment #06 PDF file is not present in the workspace filesystem (confirmed by filesystem search). As an automated agent without external browser attachment access, I cannot open or read the physical PDF directly.
  * *Compliance:* All requirements, acceptance criteria, and deliverable specifications for Task #01 have been strictly verified against the user-provided prompt instructions, the authoritative [`AGENTS.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/AGENTS.md), and prior Practice #11 / Practice #12 documentation.

---

## 2. Project Description

The Smart Campus Room Availability Checker is a client-only single-page web application designed for university students. On modern university campuses, students often spend valuable time searching for free study rooms or discovering that their preferred space is already occupied or lacks essential equipment like projectors or whiteboards. This application solves the problem by providing a quick, interactive way to find suitable spaces and verify reservation eligibility before booking.

Students can filter fictional campus rooms by required attendee capacity and equipment, select a specific room, and specify their desired start and end times in minutes past midnight. The application evaluates the request deterministically against campus booking rules using a manually supplied reference clock and fictional booking data, including operating hours, maximum session durations, maintenance blockades, and scheduling conflicts with existing reservations. It then presents clear visual feedback indicating whether the room is available or unavailable, accompanied by specific rejection reasons.

The project operates entirely within the browser using React, TypeScript, and Tailwind CSS, without requiring authentication, server backends, or real database persistence. All room listings and schedule data are completely fictional, creating a lightweight, deterministic, and privacy-safe environment for room availability checking.

*(Word count: 192 words — verified strictly within the 150–250 words requirement)*

---

## 3. Measurable Acceptance Criteria (Canonical AGENTS.md Numbering & Mapping)

To maintain absolute traceability with the project baseline, the criteria below preserve the canonical numbering defined in [`AGENTS.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/AGENTS.md), with mapping to the Practice #12 shared contract where numbering differs:

* **AC1 — Operating Hours and Chronological Bounds:**
  * Start and end times must be within $0$ to $1440$ minutes ($00:00$ to $24:00$).
  * End time must be strictly later than start time ($\text{endTime} > \text{startTime}$).
  * Start time must be strictly later than the reference current time ($\text{startTime} > \text{currentTime}$).
  *(Corresponds to Practice #12 AC1 and AC6 boundary checks).*
* **AC2 — Maximum Session Duration Cap:**
  * A booking may last at most $120$ minutes; exactly $120$ is allowed ($\text{duration} \le 120$).
  * Any duration $> 120$ minutes is rejected with `EXCEEDS_MAX_DURATION`.
  *(Corresponds to Practice #12 AC2).*
* **AC3 — Blocked Room Lockout:**
  * A blocked room ($\text{roomBlocked} = \text{true}$) is unavailable for any requested time slot.
  *(Mapped as Practice #12 AC4).*
* **AC4 — Conflict and Overlap Prevention:**
  * A requested time must not overlap an existing booking ($\text{startTime} < \text{booking.end} \land \text{endTime} > \text{booking.start}$).
  * Touching a booking's edge ($\text{endTime} == \text{booking.start}$ or $\text{startTime} == \text{booking.end}$) is allowed.
  *(Mapped as Practice #12 AC3).*
* **AC5 — Immutability of Data and Constants:**
  * Existing booking data and application constants (`EXISTING_BOOKING`, `MAX_DURATION`, `MINUTES_IN_DAY`) must not be changed by a check.
  *(Corresponds to Practice #12 AC5).*
* **AC6 — Input Validation and Responsive Layout:**
  * **Input Validation:** Invalid time input (blank/NaN, negative, or above $1440$) must show a clear, human-readable message and must not be silently corrected.
  * **Responsive Layout:** The interface incorporates responsive Tailwind breakpoints (`sm:`), but automated visual browser verification remains pending.
  *(Corresponds to Practice #12 AC6).*

### Acceptance Criteria Mapping Table

| AGENTS.md ID | Canonical Scope | Practice #12 ID | Practice #12 Scope Label |
| :---: | :--- | :---: | :--- |
| **AC1** | Hours ($0–1440$), ordering ($\text{end} > \text{start}$), future start ($\text{start} > \text{currentTime}$) | **AC1 / AC6** | Future Start Time / Input Boundaries |
| **AC2** | Max duration $\le 120$ min (exactly 120 allowed) | **AC2** | Valid Positive Duration Cap |
| **AC3** | Blocked room is unavailable | **AC4** | Blocked Room Lockout |
| **AC4** | No overlap; touching edge allowed | **AC3** | Overlapping Booking Rejection |
| **AC5** | Immutability of booking data and constants | **AC5** | Non-Destructive Decision Display |
| **AC6** | Input validation (no silent fix) & responsive layout | **AC6** | Understandable Input Feedback |

---

## 4. Common Feature Contract (Code-Based & Low-Code)

To guarantee exact behavioral parity between the React/TypeScript implementation and the Appsmith low-code implementation, both systems adhere to the following shared feature contract:

### 4.1 Input Specification

| Field Name | Type | Units / Format | Validation Constraints | Description |
| :--- | :---: | :---: | :--- | :--- |
| `startTime` | `number` (Integer) | Minutes ($0–1440$) | $0 \le \text{startTime} \le 1440$; integer required | Requested reservation start time past midnight. |
| `duration` | `number` (Integer) | Minutes ($1–120$) | $1 \le \text{duration} \le 120$; integer required | Requested session length in minutes. |
| `currentTime` | `number` (Integer) | Minutes ($0–1440$) | $0 \le \text{currentTime} \le 1440$; default $540$ | Reference clock ($540 = 09:00\text{ AM}$). |
| `roomBlocked` | `boolean` | Boolean flag | Mandatory boolean (`true`/`false`) | Room operational maintenance status. |
| `existingBookings` | `Array<Booking>` | `[{ start, end }]` | Array of objects; $0 \le \text{start} < \text{end} \le 1440$ | Confirmed bookings for the target room. |

> [!WARNING]
> **Known Implementation Inconsistency regarding Integer Validation:**  
> The common contract formally requires time inputs to be integer minutes ($0–1440$). However, the current code-based implementation in [`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts) validates finite numbers and range boundaries (`!Number.isFinite(time) || time < 0 || time > MINUTES_IN_DAY`), but does **not** strictly invoke `Number.isInteger(time)` on input values. Consequently, non-integer inputs (such as `600.5`) are not rejected by the domain validator, although `minutesToHHMM` rounds minutes using `Math.round`. Strict integer validation in the React/TypeScript codebase remains unverified and inconsistent with the contract specification.

### 4.2 Output Specification

```typescript
interface AvailabilityResponse {
  available: boolean;
  reasonCode: ReasonCode;
  message: string;
}
```

* **`available` (`boolean`):** `true` if the booking is approved; `false` if rejected.
* **`reasonCode` (`string`):** Standard machine-readable status code:
  * `'AVAILABLE'`: Approved booking.
  * `'ROOM_BLOCKED'`: Room is blocked/under maintenance.
  * `'OVERLAPS_EXISTING'`: Overlaps another reservation.
  * `'EXCEEDS_MAX_DURATION'`: Duration exceeds 120 minutes.
  * `'START_BEFORE_NOW'`: Start time is at or before `currentTime`.
  * `'END_BEFORE_START'`: Duration $\le 0$ or end time $\le$ start time.
  * `'OUT_OF_RANGE'`: Time parameters outside $0–1440$.
  * `'BLANK_INPUT'`: Input missing or non-numeric (`NaN`).
  * `'UNKNOWN_REASON'`: Fallback runtime state.
* **`message` (`string`):** Clear user-facing message explaining the decision.

### 4.3 Validation Rules
1. Non-empty check: Any `NaN` or non-numeric input returns `BLANK_INPUT`.
2. Range bounds: Any time $< 0$ or $> 1440$ returns `OUT_OF_RANGE`.
3. Duration validity: $\text{duration} \le 0$ returns `END_BEFORE_START`; $\text{duration} > 120$ returns `EXCEEDS_MAX_DURATION`.

### 4.4 Business Rules
1. **Clock Precedence:** Booking must start after current reference time ($\text{startTime} > \text{currentTime}$).
2. **Maintenance Precedence:** If $\text{roomBlocked} = \text{true}$, reject with `ROOM_BLOCKED`.
3. **Collision Avoidance:** If $\text{startTime} < \text{booking.end} \land (\text{startTime} + \text{duration}) > \text{booking.start}$, reject with `OVERLAPS_EXISTING`.
4. **Approval:** If all checks pass, return `available: true` with `reasonCode: 'AVAILABLE'`.

### 4.5 Fictional Sample Data
* **Canonical Benchmark Room:** **Study Room A-204** (`src/lib/rooms.ts`)
  * Room ID: `A-204`
  * Capacity: 4 attendees
  * Equipment: `['Projector', 'Whiteboard']`
  * Default Blocked: `false`
  * Default Bookings: `[{ start: 600, end: 660 }]` ($10:00\text{ AM} – 11:00\text{ AM}$)
  * Reference Clock: `currentTime = 540` ($09:00\text{ AM}$)

### 4.6 Canonical Test Scenarios (T1–T8)

| Scenario ID | Inputs (`startTime`, `duration`, `roomBlocked`) | Expected `available` | Expected `reasonCode` | Expected `message` |
| :---: | :--- | :---: | :---: | :--- |
| **T1** | `660`, `60`, `false` | `true` | `AVAILABLE` | "Available" |
| **T2** | `630`, `60`, `false` | `false` | `OVERLAPS_EXISTING` | "Requested time overlaps an existing booking." |
| **T3** | `660`, `60`, `true` | `false` | `ROOM_BLOCKED` | "Room is blocked." |
| **T4** | `660`, `0`, `false` | `false` | `END_BEFORE_START` | "End time must be later than start time." |
| **T5** | `660`, `121`, `false` | `false` | `EXCEEDS_MAX_DURATION` | "Booking cannot exceed 120 minutes." |
| **T6** | `500`, `60`, `false` | `false` | `START_BEFORE_NOW` | "Start time must be after the current time." |
| **T7** | `541`, `59`, `false` | `true` | `AVAILABLE` | "Available" |
| **T8** | `660`, `60`, `false` (inspect bookings) | `true` | `AVAILABLE` | Existing array `[{ start: 600, end: 660 }]` unchanged |

---

## 5. Current Baseline State

* **Git Branch:** `assignment-05`
* **Current HEAD Commit Hash:** `30a71da673e45bccba8232d110a5c61b4b8bd74c`
* **Baseline Tag:** `assignment-05-baseline` (pointing to commit `b68b78f`)
* **Git Working Tree Status:** Dirty working tree:
  * Modified: `src/lib/availability.ts`
  * Untracked:
    * `bug-detector-archive.zip`
    * `bug-detector.zip/`
    * `docs/`
    * `project 3.code-workspace`
    * `src/App.assignment06.test.tsx`
    * `src/lib/assignment06-regression.test.ts`
    * `src/lib/contract.test.ts`
* **Technology Stack:**
  * React 18.3.1, TypeScript 5.6.3, Vite 5.4.8, Tailwind CSS 3.4.13, Lucide React 0.344.0, Vitest 2.1.9, ESLint 9.11.1.
* **Development Environment:**
  * OS: macOS 15.1.1 (Darwin arm64)
  * Node.js: `v24.13.1`
  * npm: `11.8.0`

> [!NOTE]
> **Existing Baseline Functionality Notice:**  
> The starting baseline already contains previously implemented `currentTime` range validation (`validateTimeInputs`) and `24:00` endpoint formatting (`minutesToHHMM`). These represent existing codebase functionality implemented during prior review/practice tasks, and are **NOT** new Assignment #06 bug fixes implemented by AntiGravity in this session.

---

## 6. Verification Command Execution and Actual Results

All four standard verification commands were executed from the project root:

1. **Automated Test Suite (`npm run test`):**
   * Command: `vitest run`
   * Result: **103 passed / 103 total** across 8 test suites (Duration: 1.33s).
   * Suite breakdown:
     * `src/lib/booking.test.ts`: 25 passed
     * `src/lib/contract.test.ts`: 8 passed
     * `src/lib/requirements.test.ts`: 9 passed
     * `src/lib/roomFilters.test.ts`: 9 passed
     * `src/lib/assignment06-regression.test.ts`: 8 passed
     * `src/lib/explanation.test.ts`: 32 passed
     * `src/App.test.tsx`: 10 passed
     * `src/App.assignment06.test.tsx`: 2 passed
2. **TypeScript Static Check (`npm run typecheck`):**
   * Command: `tsc --noEmit -p tsconfig.app.json`
   * Result: **Exit code 0** (0 errors).
3. **ESLint Static Analysis (`npm run lint`):**
   * Command: `eslint .`
   * Result: **Exit code 0** (0 lint errors; TypeScript 5.6.3 compatibility notice logged).
4. **Production Build (`npm run build`):**
   * Command: `vite build`
   * Result: **Exit code 0** (Built in 999ms). Output bundles generated in `dist/`:
     * `dist/index.html`: 0.71 kB
     * `dist/assets/index-CYOhpeOX.css`: 18.94 kB
     * `dist/assets/index-CeRqgDnN.js`: 165.53 kB

---

## 7. Audit of Previous Assignment #06 Working Tree State

An inspection of the repository identified existing uncommitted and untracked changes referencing Assignment #06:

1. **Existing Untracked Test Files:**
   * `src/App.assignment06.test.tsx`: Contains 2 UI regression tests (`R01` testing invalid reference clock handling and `R02` testing 24:00 time endpoint formatting).
   * `src/lib/assignment06-regression.test.ts`: Contains 8 domain tests verifying `currentTime` range checks (`-1`, `1441`, `±Infinity`, `NaN`) and `minutesToHHMM(1440)` formatting.
2. **Uncommitted Working Copy Modifications in `src/lib/availability.ts`:**
   * Implementation of `validateTimeInputs` validating `currentTime` against $0–1440$ and finite bounds.
   * Format fix in `minutesToHHMM` rendering `1440` as `24:00` instead of wrapping to `00:00`.
   * Practice #12 compatibility adapter `checkAvailabilityContract` and contract type definitions.
3. **Assessment of Baseline Cleanliness:**
   * The repository is currently on branch `assignment-05` at commit `30a71da`.
   * A clean, isolated `assignment-06` branch has not yet been branched or committed.
   * Existing tests and logic pass 100% (103/103 tests pass), but the presence of pre-existing untracked files means the working tree is **dirty**. Per instructions, these files are preserved as-is without modification or deletion.

---

## 8. AI Usage Record

* **Prompt:** Assignment #06 Task #01 prompt requesting baseline audit, requirements specification, common feature contract, command execution, and documentation creation.
* **Actions Taken:**
  * Inspected repository state using `git status`, `git branch`, `git log`, and `git diff`.
  * Verified runtime environment using `node -v`, `npm -v`, `uname`, and `sw_vers`.
  * Executed all 4 verification commands (`test`, `typecheck`, `lint`, `build`) and recorded exact outputs.
  * Formulated project description (192 words) and 6 measurable acceptance criteria conforming to `AGENTS.md` and Practice #12.
  * Documented existing baseline functionality and contract inconsistencies regarding integer validation.
  * Created and updated `docs/assignment06/task01-baseline.md`.
* **Findings:**
  * Project test count has increased to 103 tests due to previously created contract and regression suites.
  * Working tree is on branch `assignment-05` with uncommitted changes in `src/lib/availability.ts` and untracked Assignment #06 test files.
* **Verification:** All 103 tests pass; zero TypeScript errors; zero ESLint errors; production build succeeds.

---

## 9. Required Screenshot Instructions for Task #01

Capture the following screenshots for the Assignment #06 Task #01 submission evidence:

1. **Git State & Branch Baseline:**
   * **Command:** `git branch --show-current && git rev-parse HEAD && git status --short`
   * **Display:** Shows branch `assignment-05`, commit `30a71da...`, and modified/untracked files.
2. **Automated Test Results (103 Tests):**
   * **Command:** `npm run test`
   * **Display:** Shows Vitest summary with 8 test files passed and 103 tests passed.
3. **Typecheck & Lint Verification:**
   * **Command:** `npm run typecheck && npm run lint`
   * **Display:** Shows clean completion of TypeScript compilation and ESLint.
4. **Production Build Verification:**
   * **Command:** `npm run build`
   * **Display:** Shows Vite production build generating `dist/` bundles.
5. **Baseline Documentation:**
   * **File View:** `docs/assignment06/task01-baseline.md` opened in editor or rendered markdown.
