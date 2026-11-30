# Practice #12: Task #03 — Code-Based Implementation Verification & Adaptation

**Project:** Smart Campus Room Availability Checker  
**Role:** Senior React and TypeScript Software Engineer  
**Date:** November 25, 2026  
**Target:** Verification and Minimal Adaptation against `docs/practice12-common-contract.md`  

---

## 1. Implementation Overview

The traditional code-based implementation is a client-only single-page application built with React 18, TypeScript 5, Vite 5, and Tailwind CSS 3.

Inspection confirms that the application already cleanly separates responsibilities across three distinct architectural layers:
1. **Input Validation & Form Capture:** Handled by [`src/components/NumberField.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/NumberField.tsx#L33-L35) (preserving blank/NaN inputs without silent clamping) and the domain boundary checks in [`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L47-L55).
2. **Authoritative Availability Calculation:** Handled purely and immutably by `checkAvailability()` in [`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L43-L79), which enforces AC1–AC5 and emits canonical `ReasonCode` values.
3. **UI Result Presentation:** Handled by [`src/components/AvailabilityResult.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/AvailabilityResult.tsx#L12-L42), rendering accessible green/red status cards alongside the optional simulated AI explanation card ([`src/components/ExplainSection.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/ExplainSection.tsx)).

To satisfy the Practice #12 Common Contract without altering the existing UI or breaking existing tests, a minimal compatibility adapter `checkAvailabilityContract()` was added to `src/lib/availability.ts` and verified with 8 new automated contract tests in `src/lib/contract.test.ts`.

---

## 2. Requirements Coverage (AC1–AC6 & Shared Contract)

| Criterion / Requirement | Implementation Evidence | Status |
| :--- | :--- | :---: |
| **AC1: Future Start Time & Range** | `checkAvailability()` enforces `0 <= start, end <= 1440`, `end > start`, and `start > currentTime` (`src/lib/availability.ts:51-61`). | **VERIFIED** |
| **AC2: Positive Duration $\le 120$ Min** | Enforces `end - start <= MAX_DURATION` ($120\text{ min}$) and `end > start` (`src/lib/availability.ts:55-65`). Zero-duration maps to `END_BEFORE_START`. | **VERIFIED** |
| **AC3: Overlap Rejection** | Rejects `start < booking.end && end > booking.start`; permits touching edges (`src/lib/availability.ts:71-75`). | **VERIFIED** |
| **AC4: Blocked Room Lockout** | Rejects `roomBlocked === true` with `ROOM_BLOCKED` (`src/lib/availability.ts:67-69`). | **VERIFIED** |
| **AC5: Non-Destructive Display** | Pure read-only array iteration; `existingBookings` and constants (`EXISTING_BOOKING`, `MAX_DURATION`, `MINUTES_IN_DAY`) remain immutable. | **VERIFIED** |
| **AC6: Input Validation & Layout** | Invalid inputs (`NaN`, negative, $>1440$) show explicit error messages (`App.test.tsx`, `booking.test.ts`). Responsive layout uses Tailwind breakpoints (`sm:`). | **PARTIAL** (Layout visual check pending) |
| **Existing Features Preserved** | Room capacity/equipment filters, room selection, and optional AI explanation (`ExplainSection.tsx`) remain 100% intact. | **VERIFIED** |

---

## 3. Files Inspected and Modified

### 3.1 Files Inspected (Unchanged)
* [`src/App.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.tsx): State management, filter updates, room selection, check handler, and responsive layout container.
* [`src/lib/rooms.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/rooms.ts): Fictional room data (`A-204`, `B-105`, `C-301`, `D-102`).
* [`src/components/AvailabilityResult.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/AvailabilityResult.tsx): Result status card rendering.
* [`src/components/NumberField.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/NumberField.tsx): Input component preserving `NaN` on empty strings.
* [`src/components/RoomList.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/RoomList.tsx): Selectable room cards with flex-wrap layouts.
* [`src/lib/booking.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/booking.test.ts), [`src/App.test.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.test.tsx), [`src/lib/explanation.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/explanation.test.ts).

### 3.2 Files Modified / Added (Minimal Contract Adaptation)
* [`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L81-L116): Added `ContractAvailabilityInput`, `ContractAvailabilityOutput`, and `checkAvailabilityContract()` adapter mapping `endTime = startTime + duration` to `checkAvailability()`. Existing rules and functions remain completely unmodified.
* [`src/lib/contract.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/contract.test.ts): Created 8 automated tests verifying shared contract scenarios **T1–T8** against `checkAvailabilityContract()`.

---

## 4. Shared Contract Compatibility

### 4.1 Bridging `endTime` vs. `duration`
The existing React UI (`App.tsx:225-242`) collects `startTime` and `endTime`, whereas the shared contract specifies `startTime` and `duration`. 

To maintain compatibility without breaking existing UI components or existing `App.test.tsx` selectors, `checkAvailabilityContract()` implements the contract mapping directly over the existing domain engine:
```typescript
const endTime = startTime + duration;
const res = checkAvailability({
  currentTime,
  startTime,
  endTime,
  roomBlocked,
  existingBookings,
});
```
This guarantees:
- **Zero-minute duration (`duration = 0`):** Produces `endTime = startTime`, triggering `!(end > start)` and returning `END_BEFORE_START`.
- **121-minute duration (`duration = 121`):** Produces `endTime - startTime = 121`, triggering `EXCEEDS_MAX_DURATION`.
- **Output Normalization:** Normalizes optional `reason?: string` into a guaranteed `message: string` (`res.reason ?? (res.available ? 'Available' : 'Unavailable')`).

---

## 5. Responsive Design Verification

### 5.1 Responsive Styling Evidence (Code Inspection)
The layout is built with mobile-first Tailwind CSS utility classes:
* **Outer Container & Padding:** [`src/App.tsx:120, 126`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.tsx#L120) uses `px-4 py-10 sm:py-14` and `mx-auto max-w-2xl`, preventing horizontal overflow on narrow screens while centering the layout up to $672\text{px}$ on desktop ($1440\text{px}$).
* **Card Padding:** [`src/App.tsx:144, 185, 207`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.tsx#L144) uses `p-6 sm:p-7`.
* **Time Inputs Grid:** [`src/App.tsx:215`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.tsx#L215) uses `grid gap-5 sm:grid-cols-3`, stacking the 3 time inputs vertically on mobile ($375\text{px}$) and arranging them in 3 side-by-side columns at `sm:` ($\ge 640\text{px}$, including $1440\text{px}$ desktop).
* **Equipment Filters & Room Cards:** [`src/App.tsx:158`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.tsx#L158) and [`src/components/RoomList.tsx:32, 47`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/RoomList.tsx#L32) use `flex-wrap` so badges, capacity tags, and checkboxes wrap gracefully without clipping.
* **Primary Action Button:** [`src/App.tsx:248`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.tsx#L248) uses `w-full` for full-width touch accessibility.

### 5.2 Verification Limitation
Because automated tests run in headless `jsdom` (which does not compute CSS layout geometry or bounding boxes) and no browser-based visual runner is active in this environment, **actual graphical rendering at $1440\text{px}$ and $375\text{px}$ viewports has not been visually executed**.

---

## 6. Automated Quality Checks & Test Results

All four quality verification commands were executed after the final edit on November 25, 2026:

| Command | Exit Code | Result Summary |
| :--- | :---: | :--- |
| `npm run test` | `0` | **93 passed out of 93 tests** across 6 test files (100% pass rate):<br/>• `src/lib/booking.test.ts` (25 passed)<br/>• `src/lib/contract.test.ts` (8 passed — **NEW T1–T8 tests**)<br/>• `src/lib/requirements.test.ts` (9 passed)<br/>• `src/lib/roomFilters.test.ts` (9 passed)<br/>• `src/lib/explanation.test.ts` (32 passed)<br/>• `src/App.test.tsx` (10 passed) |
| `npm run typecheck` | `0` | `tsc --noEmit -p tsconfig.app.json` — **0 TypeScript errors** |
| `npm run lint` | `0` | `eslint .` — **0 errors, 0 warnings** |
| `npm run build` | `0` | `vite build` — **1576 modules transformed in 978ms** (`dist/assets/index-RwO4tekO.js`: $165.43\text{ kB}$) |

---

## 7. Implementation Evidence Locations (For Screenshots)

1. **Input Validation Logic:** [`src/lib/availability.ts:47-55`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L47-L55) and [`src/components/NumberField.tsx:33-34`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/NumberField.tsx#L33-L34)
2. **Availability Calculation & Contract Adapter:** [`src/lib/availability.ts:43-116`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L43-L116)
3. **UI Result Presentation:** [`src/components/AvailabilityResult.tsx:12-42`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/AvailabilityResult.tsx#L12-L42)
4. **Responsive Styling:** [`src/App.tsx:120-252`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.tsx#L120-L252) and [`src/components/RoomList.tsx:26-58`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/RoomList.tsx#L26-L58)

---

## 8. Remaining Limitations

1. **Browser Viewport Verification Pending:** Visual layout checks at $375\text{px}$ and $1440\text{px}$ require manual browser inspection or Playwright/Cypress testing.
2. **UI Input Variance:** The live React UI retains `startTime` and `endTime` fields to preserve existing UI tests, while `checkAvailabilityContract()` bridges the `duration`-based contract programmatically.
3. **Client-Side Only:** No backend persistence or real-time clock synchronization (`currentTime` defaults to `540`).
