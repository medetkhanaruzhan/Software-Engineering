# Practice #12 — Task #07: Security Review

**Project:** Smart Campus Room Availability Checker  
**Reviewer Role:** Software Security Reviewer  
**Technology Stack:** React 18, TypeScript 5, Vite 5, Tailwind CSS 3  
**Date:** November 25, 2026  
**Assessment Type:** Read-Only Application Security Assessment  

---

## 1. Objective

The objective of this security review is to conduct a rigorous, evidence-based security assessment of the Smart Campus Room Availability Checker codebase. 

The evaluation encompasses:
- Static Application Security Testing (SAST) of client-side source code.
- Input validation and boundary enforcement.
- Injection vectors and Cross-Site Scripting (XSS).
- Authentication and access control architecture.
- Sensitive data and secret detection.
- Software Composition Analysis (SCA) of third-party dependencies.
- Runtime security considerations (DAST).

---

## 2. Application Scope

The Smart Campus Room Availability Checker is an educational, client-only single-page web application (SPA):
* **No Server Backend or Production Database:** The application operates entirely inside the user's browser runtime. State is held in React component memory and resets on page reload.
* **Fictional Data:** All room schedules, equipment inventories, and room IDs (`A-204`, `B-105`, `C-301`, `D-102`) are synthetic demonstration data.
* **No Regulated or Financial Data:** The application does not process Personally Identifiable Information (PII), student credentials, or payment transactions.

---

## 3. Input Validation

The application was reviewed against nine common input edge cases and boundary conditions to determine where validation occurs:

| Input Condition | Where Validated | Validation Mechanism & Handling | Security / Robustness Assessment |
| :--- | :---: | :--- | :---: |
| **Empty / Blank Input** | Both (UI & Logic) | `NumberField.tsx:34` converts empty strings to `NaN`. `availability.ts:48-50` checks `[currentTime, start, end].some(Number.isNaN)` and returns `BLANK_INPUT` ("Enter a value for every time field."). | **PASS** |
| **Negative Start Time** | Both (UI & Logic) | `NumberField.tsx:31` specifies `min={0}`. `availability.ts:52-54` checks `start < 0` and returns `OUT_OF_RANGE` ("Times must be between 0 and 1440 minutes."). | **PASS** |
| **Start Time > 1440** | Both (UI & Logic) | `NumberField.tsx:32` specifies `max={1440}`. `availability.ts:52-54` checks `start > MINUTES_IN_DAY` and returns `OUT_OF_RANGE`. | **PASS** |
| **Zero Duration** | Logic | When duration is $0$, `endTime == startTime`. `availability.ts:56-58` checks `!(end > start)` and returns `END_BEFORE_START` ("End time must be later than start time."). | **PASS** |
| **Duration > 120 Min** | Logic | `availability.ts:64-66` checks `end - start > MAX_DURATION` and returns `EXCEEDS_MAX_DURATION` ("Booking cannot exceed 120 minutes."). | **PASS** |
| **Start Time in the Past** | Logic | `availability.ts:60-62` evaluates `!(start > currentTime)` against the campus reference clock and returns `START_BEFORE_NOW` ("Start time must be after the current time."). | **PASS** |
| **Invalid Numeric Values** | Both (UI & Logic) | HTML5 input `type="number"` limits non-numeric input. `availability.ts` explicitly guards against `NaN` on all time parameters. | **PASS** |
| **Overlapping Bookings** | Logic | `availability.ts:72-76` iterates `existingBookings` checking `start < b.end && end > b.start`, returning `OVERLAPS_EXISTING`. Adjacent boundary touching is safely allowed. | **PASS** |
| **Blocked Rooms** | Logic | `availability.ts:68-70` checks `roomBlocked === true` and immediately returns `ROOM_BLOCKED` ("Room is blocked."). | **PASS** |

### Validation Architecture Finding:
Validation follows a defense-in-depth model: while HTML5 UI input constraints (`min`, `max`, `type="number"`) provide client-side user guidance, **the authoritative availability engine in `src/lib/availability.ts` independently enforces every single constraint**. No user input can bypass validation logic to produce an invalid booking state.

---

## 4. Injection and Cross-Site Scripting (XSS)

A comprehensive code search was conducted across the `src/` directory for common JavaScript DOM injection sinks:

* **`dangerouslySetInnerHTML` Check:** 0 occurrences found (`grep -rn "dangerouslySetInnerHTML" src/`).
* **Direct `innerHTML` Assignment Check:** 0 occurrences found (`grep -rn "innerHTML" src/`).
* **Dynamic Code Execution (`eval()`, `new Function()`):** 0 occurrences found (`grep -rn "eval(" src/`).
* **JSX Text Interpolation:** All dynamic user inputs, room labels (`{room.name}`), availability messages (`{result.reason}`), and times (`{minutesToHHMM(...)}`) are rendered via standard React JSX text nodes. React automatically escapes HTML entity characters (`<`, `>`, `&`, `"`, `'`), preventing script injection into the DOM.
* **Explanation Prompt Delimiters:** In [`src/lib/explanation.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/explanation.ts), the mock LLM adapter interpolates `roomLabel` into deterministic string templates. Because the mock adapter executes locally without an external LLM API and output is rendered as escaped text inside [`src/components/ExplainSection.tsx`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/ExplainSection.tsx#L32), this does not constitute an exploitable XSS vector.

---

## 5. Authentication and Permissions

The application was examined for identity, access control, and authorization mechanisms:

* **Authentication:** None present.
* **Authorization / Roles:** None present.
* **Protected Endpoints / Admin Functions:** None present.

### Contextual Evaluation:
The absence of authentication is an **intentional design decision** documented in [`AGENTS.md:6`](file:///Users/aruzhanmedetkhan/Downloads/project%203/AGENTS.md#L6) (*"No backend, no login or registration, no database"*). Because the application is a standalone public utility for viewing fictional room schedules and checking time availability, authentication and role-based permissions are **not necessary** for the current scope. Intentionally absent authentication is classified as **NOT APPLICABLE** rather than a defect.

---

## 6. Sensitive Data

The repository was searched for hardcoded credentials, secret keys, access tokens, and environment variables:

* **Search Results:**
  - Hardcoded Passwords: None found.
  - API Keys / Access Tokens (AWS, OpenAI, Gemini, etc.): None found.
  - Environment Files (`.env`, `.env.local`): None present in repository.
  - Private Keys (`.pem`, `.key`): None present.
  - Database Connection Strings: None present.
* **Fictional Data Verification:** All room entries in `src/lib/rooms.ts` represent generic fictional campus rooms (`Study Room A-204`, etc.) with zero personal student data.

---

## 7. Dependency Security (Software Composition Analysis — SCA)

Software Composition Analysis was performed using the standard npm package audit tool:

```bash
npm audit --json
```

### Audit Findings:
* **Audit Execution:** Executed against `package.json` and `package-lock.json` containing 398 total packages (22 production dependencies, 377 development dependencies, 41 optional dependencies).
* **Vulnerability Count:** **25 vulnerabilities reported** in development dependencies:
  - **Critical:** 2 (Vitest UI development server arbitrary file read via `@vitest/mocker` / `vitest` in dev mode)
  - **High:** 14 (Development WebSocket library `ws` used by build tools; `esbuild` path traversal in dev server)
  - **Moderate:** 7 (`vite` dev server fs.deny bypass on Windows alternate paths; `@humanfs/node` symlink handling)
  - **Low:** 2 (`@babel/core` sourceMappingURL; `@eslint/plugin-kit` regex complexity)
* **Production Runtime Impact:** **Low / Non-exploitable in production.**  
  All 25 reported advisories reside strictly inside `devDependencies` (Vite, Vitest, ESLint, Babel). The production build output (`dist/assets/index-*.js`) is a static client bundle containing only React, ReactDOM, Lucide icons, and application code. None of the vulnerable development server modules are packaged into the production bundle.
* **Dormant Dependency Notice:** `package.json:16` contains `"@supabase/supabase-js": "^2.57.4"`. While confirmed completely unimported in `src/` and tree-shaken out of `dist/`, pruning unused dependencies remains a best practice to reduce overall supply-chain attack surface.

---

## 8. Runtime Security Checks (DAST)

Safe runtime checks were evaluated using the automated test suite simulating DOM interactions:

* **Invalid Numeric and Boundary Inputs:** Automated integration tests in `src/App.test.tsx` and `src/lib/booking.test.ts` submit inputs such as `startTime: -50`, `endTime: 1500`, and `startTime: NaN`. The application consistently displays explicit user-facing error cards without throwing unhandled JavaScript exceptions, rendering broken UI states, or exposing raw call stacks.
* **Interactive Live Browser DAST:** **Not performed.** Interactive dynamic application security testing (such as automated web vulnerability scanners or live browser session interception) was not conducted because this environment lacks an active browser testing harness.

---

## 9. Security Checklist

| Security Area | Check Performed | Result | Supporting Evidence | Risk Level | Recommendation |
| :--- | :--- | :---: | :--- | :---: | :--- |
| **Input Validation** | Validate boundary times, NaN, negative, past times, overlaps | **PASS** | `src/lib/availability.ts:47-79`<br/>Full coverage across all 8 contract tests. | Low | Maintain dual validation in UI and domain engine. |
| **Cross-Site Scripting (XSS)** | Scan for `dangerouslySetInnerHTML`, `innerHTML`, `eval()` | **PASS** | 0 occurrences in `src/`. Standard JSX text node escaping in React. | Negligible | Continue prohibiting raw HTML injection APIs. |
| **Authentication & AuthZ** | Inspect access control and role requirements | **NOT APPLICABLE** | Client-only application with fictional data; no sensitive assets. | Negligible | If real bookings or persistent user accounts are added in the future, implement OAuth/JWT. |
| **Sensitive Data Exposure** | Search for API keys, passwords, secrets, `.env` files | **PASS** | 0 credentials found. Clean Git working tree. | Negligible | Continue enforcing `.gitignore` restrictions. |
| **Dependency Security (SCA)** | `npm audit` on dependency tree | **FAIL** (Dev Tools) / **PASS** (Prod Bundle) | 25 vulnerabilities in devDependencies (`vitest`, `vite`, `ws`). Production bundle clean. | Low (Dev Only) | Upgrade Vitest to $\ge 3.2.6$ and Vite when project governance allows dependency updates. |
| **Runtime DAST Checks** | Negative, boundary, and NaN error handling | **PASS** (Simulated) / **NOT VERIFIED** (Live Browser) | Tested via Vitest and RTL in `App.test.tsx`. Live browser session not performed. | Low | Conduct manual browser smoke test prior to public deployment. |

---

## 10. Remaining Risks

1. **Development Toolchain Vulnerabilities:** 25 vulnerabilities exist in `devDependencies` (notably Vitest and Vite development server advisories). While not present in production client bundles, running Vitest or Vite dev servers on untrusted public networks could present local machine risks.
2. **Dormant Dependency Footprint:** Unused `@supabase/supabase-js` remains in `package.json`. While tree-shaken from production builds, it adds unnecessary supply-chain package exposure.
3. **Absence of Rate Limiting / DoS Protection:** Because the app is client-side, rate limiting is not applicable locally, but if deployed as an API in the future, request throttling would be necessary.

---

## 11. Conclusion

The existing React + TypeScript implementation of the Smart Campus Room Availability Checker demonstrates a **robust security posture for its intended academic, client-only scope**:
* Business logic in `src/lib/availability.ts` strictly validates all nine boundary conditions, preventing invalid state progression.
* Zero unsafe DOM sinks (`dangerouslySetInnerHTML`, `innerHTML`, `eval`) exist in the codebase, preventing client-side injection attacks.
* No credentials, private tokens, or sensitive user data are present in the repository.
* Production client bundles remain unaffected by development-only dependency vulnerabilities.

The application satisfies the security expectations for Practice #12.
