# Practice #12: Task #02 — Common Contract Specification

**Project:** Smart Campus Room Availability Checker  
**Author:** Software Requirements Engineer  
**Date:** November 25, 2026  
**Status:** Approved Shared Requirements Specification  
**Scope:** Universal contract for Code-Based (React + TypeScript) and Low-Code Implementations  

---

## 1. Overview and Purpose

This document specifies the shared functional contract and operational requirements for the **Smart Campus Room Availability Checker**. 

The goal of Practice #12 is to conduct an objective, evidence-based comparison between:
1. **The Traditional Code-Based Implementation:** A hand-crafted client application built using React 18, TypeScript 5, Vite, and Tailwind CSS.
2. **A Low-Code Implementation:** A visually assembled application built using a low-code UI and logic builder (e.g., Tooljet, Appsmith, Retool, or FlutterFlow).

To ensure a fair and consistent benchmark, both platforms must conform to the **exact same user story, acceptance criteria, input/output data structures, business rules, and test scenarios**.

---

## PART 1 — USER STORY

### Primary User Story
> **As a** campus student planning a study or group collaboration session,  
> **I want to** select a study room and submit my desired start time and duration,  
> **So that** I can immediately find out if the room is free and valid to book without scheduling conflicts or violating campus booking rules.

### User Persona
* **Role:** University Student.
* **Context:** Booking a quiet or equipped study space between classes.
* **Expectations:** Instant deterministic feedback (Available vs. Unavailable) with clear explanations when a booking is rejected.

---

## PART 2 — ACCEPTANCE CRITERIA

The shared contract defines exactly six functional acceptance criteria derived from the authoritative domain logic in [`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts):

* **AC1 — Future Start Time Requirement:**  
  The requested booking start time must be strictly in the future relative to the current campus reference clock (`startTime > currentTime`).
* **AC2 — Valid Positive Duration Cap:**  
  The booking duration must be strictly greater than zero (`duration > 0`) and must not exceed 120 minutes (`duration <= 120`). Exactly 120 minutes is permitted.
* **AC3 — Overlapping Booking Rejection:**  
  The requested interval must not overlap any existing booking for the selected room (`start < existing.end && end > existing.start`). Touching adjacent edges (`end == existing.start` or `start == existing.end`) is permitted.
* **AC4 — Blocked Room Lockout:**  
  A room marked as blocked (`roomBlocked == true`) is unavailable regardless of the requested time or duration.
* **AC5 — Non-Destructive Decision Display:**  
  The application must clearly present whether the room is available or unavailable along with the reason, without modifying or mutating existing booking records or application constants.
* **AC6 — Understandable Input Feedback:**  
  Invalid, non-numeric, or out-of-range inputs (e.g., times outside $00:00$ to $24:00$, blank fields) must produce explicit, human-readable error messages without silent corrections or unhandled crashes.

---

## PART 3 — INPUT CONTRACT

All time-related values are represented as integer **minutes since midnight** ($0$ to $1440$, where $0 = 00:00$, $540 = 09:00\text{ AM}$, and $1440 = 24:00$).

### 3.1 Input Schema

| Field Name | Data Type | Units / Format | Validation Constraints | Description |
| :--- | :---: | :---: | :--- | :--- |
| `startTime` | `Integer` | Minutes ($0–1440$) | $0 \le \text{startTime} \le 1440$; must be a valid number | Requested start time from midnight. |
| `duration` | `Integer` | Minutes ($1–120$) | $1 \le \text{duration} \le 120$; strictly positive | Desired length of the reservation session. |
| `currentTime` | `Integer` | Minutes ($0–1440$) | Fixed campus reference clock | Baseline clock time (standard default: $540$). |
| `roomBlocked` | `Boolean` | Flag (`true` / `false`) | Mandatory boolean | Indicates whether the room is under maintenance. |
| `existingBookings` | `Array<Booking>` | List of `{ start, end }` | $0 \le \text{start} < \text{end} \le 1440$ | Existing scheduled reservations for the room. |

### 3.2 Canonical Fictional Benchmark Room
For all standard comparisons across both implementations, the reference scenario uses **Study Room A-204** from [`src/lib/rooms.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/rooms.ts):
- **Room ID:** `A-204`
- **Room Name:** "Study Room A-204"
- **Capacity:** 4 attendees
- **Equipment:** `['Projector', 'Whiteboard']`
- **Default Blocked Status:** `false`
- **Default Existing Bookings:** `[{ start: 600, end: 660 }]` (corresponding to 10:00 AM – 11:00 AM)
- **Standard Reference Clock:** `currentTime = 540` (corresponding to 09:00 AM)

---

## PART 4 — OUTPUT CONTRACT

Both implementations must produce a structured output object containing three standardized fields:

```typescript
interface AvailabilityResponse {
  available: boolean;
  reasonCode: ReasonCode;
  message?: string;
}
```

### 4.1 Output Field Definitions

1. **`available` (Boolean):**
   - `true`: The requested time slot meets all criteria and can be booked.
   - `false`: The request violates one or more rules and cannot be scheduled.

2. **`reasonCode` (String / Enum):**
   Machine-readable identifier matching the canonical domain type:
   - `'AVAILABLE'`: Booking is approved.
   - `'ROOM_BLOCKED'`: Room is closed or under maintenance.
   - `'OVERLAPS_EXISTING'`: Interval overlaps another confirmed reservation.
   - `'EXCEEDS_MAX_DURATION'`: Duration exceeds the 120-minute cap.
   - `'START_BEFORE_NOW'`: Start time is at or before the current reference clock.
   - `'END_BEFORE_START'`: Duration is zero or negative (calculated `endTime <= startTime`).
   - `'OUT_OF_RANGE'`: Time parameters fall outside $0–1440$ minutes.
   - `'BLANK_INPUT'`: Required time input is missing or non-numeric (`NaN`).
   - `'UNKNOWN_REASON'`: Fallback code for unrecognized runtime states.

3. **`message` (String):**
   Human-readable feedback string displayed directly in the user interface. Must accurately convey the reason for rejection or confirm availability.

---

## PART 5 — SHARED TEST DATA

The following eight test scenarios must be executed against both implementations to ensure exact behavioral parity. Unless explicitly modified by the test case, all scenarios use the **Study Room A-204 benchmark data** (`currentTime = 540`, `existingBookings = [{ start: 600, end: 660 }]`, `roomBlocked = false`).

| Scenario ID | Scenario Name | Input Parameters | Expected `available` | Expected `reasonCode` | Expected Visible `message` |
| :---: | :--- | :--- | :---: | :---: | :--- |
| **T1** | Valid Free Interval | `startTime: 660` (11:00)<br/>`duration: 60`<br/>`roomBlocked: false` | `true` | `AVAILABLE` | "Available" (No rejection reason) |
| **T2** | Overlapping Reservation | `startTime: 630` (10:30)<br/>`duration: 60`<br/>`roomBlocked: false` | `false` | `OVERLAPS_EXISTING` | "Requested time overlaps an existing booking." |
| **T3** | Blocked Room | `startTime: 660` (11:00)<br/>`duration: 60`<br/>`roomBlocked: true` | `false` | `ROOM_BLOCKED` | "Room is blocked." |
| **T4** | Zero-Minute Duration | `startTime: 660` (11:00)<br/>`duration: 0`<br/>`roomBlocked: false` | `false` | `END_BEFORE_START` | "End time must be later than start time." |
| **T5** | Exceeds Duration Cap | `startTime: 660` (11:00)<br/>`duration: 121`<br/>`roomBlocked: false` | `false` | `EXCEEDS_MAX_DURATION` | "Booking cannot exceed 120 minutes." |
| **T6** | Start Time in the Past | `startTime: 500` (08:20)<br/>`duration: 60`<br/>`roomBlocked: false` | `false` | `START_BEFORE_NOW` | "Start time must be after the current time." |
| **T7** | Adjacent Non-Overlapping | `startTime: 541` (09:01)<br/>`duration: 59` (ends at 600)<br/>`roomBlocked: false` | `true` | `AVAILABLE` | "Available" (Touching booking start is allowed) |
| **T8** | Immutability Verification | Run T1 check; inspect `existingBookings` array | `true` | `AVAILABLE` | Array length remains 1; elements `{ start: 600, end: 660 }` unmodified |

---

## PART 6 — IMPLEMENTATION CONSISTENCY & UI MAPPING

### 6.1 Architectural Mapping Across Paradigms

```mermaid
flowchart TD
    subgraph Shared_Contract [Shared Functional Contract]
        SC_In["Inputs:<br/>startTime, duration, currentTime, roomBlocked, existingBookings"]
        SC_Logic["Rules Engine:<br/>AC1 (Clock), AC2 (Duration), AC3 (Overlap), AC4 (Blocked)"]
        SC_Out["Output:<br/>available, reasonCode, message"]
    end

    subgraph Code_Based [Traditional React + TypeScript]
        CB_UI["App.tsx State:<br/>startTime: 660, endTime: 720<br/>(Derived: duration = endTime - startTime)"]
        CB_Engine["checkAvailability()<br/>in src/lib/availability.ts"]
        CB_Render["AvailabilityResult.tsx Card<br/>Tailwind Badges (Emerald / Rose)"]
    end

    subgraph Low_Code [Visual Low-Code Platform]
        LC_UI["Visual Form Controls:<br/>Start Time Number Input<br/>Duration Number Input / Dropdown"]
        LC_Engine["Visual Flow / Expression Query:<br/>JS Transformer or Low-Code Filter Rule"]
        LC_Render["Low-Code Container / Alert Box<br/>Conditional Color Formatting"]
    end

    SC_In -.-> CB_UI
    SC_In -.-> LC_UI
    CB_UI --> CB_Engine
    LC_UI --> LC_Engine
    CB_Engine --> CB_Render
    LC_Engine --> LC_Render
    CB_Render -.-> SC_Out
    LC_Render -.-> SC_Out
```

### 6.2 Key Interface Differences and Reconciliations

1. **`endTime` vs. `duration`:**
   - **Existing Code-Based App:** The React component [`src/App.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.tsx) presents two explicit number fields: *Start time (min)* and *End time (min)*. The duration is implicitly calculated as `endTime - startTime`.
   - **Shared Contract & Low-Code App:** The common contract specifies *Start time* and *Duration*.
   - **Reconciliation:** 
     $$\text{endTime} = \text{startTime} + \text{duration}$$
     In the code-based implementation, when `duration = 0`, `endTime = startTime`, which triggers the domain rule `!(end > start)` and returns `END_BEFORE_START` ("End time must be later than start time."). In the low-code app, a zero duration is mapped to the same condition.

2. **Time Boundary Inputs:**
   - Both implementations must validate the lower bound ($0$) and upper bound ($1440$) for total daily minutes. If `startTime + duration > 1440`, both systems must reject with `OUT_OF_RANGE`.

3. **Status Feedback Rendering:**
   - **Code-Based:** Rendered by [`src/components/AvailabilityResult.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/AvailabilityResult.tsx) using Tailwind CSS badges (`bg-emerald-50` / `bg-rose-50`).
   - **Low-Code:** Rendered using conditional visibility on native low-code alert banners or status containers styled with matching green/red status states.

4. **Immutability Handling:**
   - In TypeScript, immutability is maintained by avoiding array mutations (`push`, `splice`) and returning fresh objects.
   - In low-code tools, existing bookings are typically held in component state or table data; the query evaluator must read the list as read-only parameters without firing update mutations.

---

## 7. Unresolved Compatibility Considerations

1. **Input Interface Variance:** The existing React application does not yet have a dedicated "Duration" input field in `App.tsx` (it uses start and end inputs). To test the code-based engine against the contract, the mapping `endTime = startTime + duration` must be applied by test callers or form wrappers.
2. **AI Explanation Feature Scope:** The code-based application includes an optional simulated AI explanation card (`ExplainSection.tsx`). Because low-code builders often lack local mock LLM adapters out-of-the-box, **the explanation feature is treated as an optional code-side extension** and is excluded from the core availability comparison contract.
3. **Responsive Visual Testing:** Responsive layout behavior (AC6) depends on CSS layout engines. Parity verification requires visual inspections across both platforms at standard mobile widths ($375\text{px}$).

---

*Specification complete. This contract is published at `docs/practice12-common-contract.md` to govern Practice #12 implementation tasks.*
