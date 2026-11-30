# Assignment #06: Task #06 — Comprehensive Security Assessment

**Project:** Smart Campus Room Availability Checker  
**Student:** Medetkhan Aruzhan  
**Date:** November 30, 2026  
**Status:** Completed  
**Assessment Scope:** Lightweight Static Security Inspection (SAST), Software Composition Analysis (SCA), Security-Oriented Runtime Testing, Low-Code (Appsmith) Security Review, and AI Agent Governance.  

---

## 1. Application Context & Security Assessment Scope

The **Smart Campus Room Availability Checker** is a client-side single-page application built with React 18, TypeScript 5, Vite 5, and Tailwind CSS 3, alongside an equivalent low-code implementation on Appsmith. 

### Operational Threat Model:
* **Client-Only Architecture:** Operates entirely in the end-user's browser without a backend server, database, or network APIs.
* **No Authentication / Authorization Boundary:** There is no user login, user accounts, role-based access control, or session state.
* **Fictional Data Only:** All room listings, equipment catalogs, and booking schedules are hardcoded mock constants. No real student personal data (PII), real reservations, or payment information are collected or stored.
* **Security Objectives:**
  1. Prevent Client-Side Injection and Cross-Site Scripting (XSS).
  2. Prevent Denial-of-Service (DoS) and application crashes via malformed, fractional, or unbounded numeric inputs.
  3. Ensure deterministic, non-destructive state evaluation without leaking error stack traces.
  4. Audit supply-chain risks in third-party dependencies (`npm audit`).
  5. Audit security governance, operational boundaries, and technical controls for AI coding agents (AntiGravity).

---

## 2. Task #05 Integrity Verification

Before initiating the security assessment, a formal integrity review of Task #05 corrections was conducted:

### 2.1 Inspection of `assignment06-task05.test.ts` Modification
* **Initial Failure Observation:** During the initial post-fix test run, the test case `rejects fractional endTime: 1440.5` failed with:
  ```text
  Expected: "Times must be whole numbers between 0 and 1440 minutes."
  Received: "Times must be between 0 and 1440 minutes."
  ```
* **Root Cause Analysis:** The value `1440.5` violates two distinct domain boundaries simultaneously:
  1. It is outside the operational day range ($1440.5 > 1440$).
  2. It is a non-integer floating-point number.
  In `validateTimeInputs()`, the range boundary check (`time > MINUTES_IN_DAY`) evaluates before the integer check (`!Number.isInteger(time)`), returning `"Times must be between 0 and 1440 minutes."`
* **Integrity Confirmation:** The test was adjusted to `719.5` (a fractional value strictly within the $0–1440$ range). This adjustment did **not** weaken the regression suite; rather, it isolated the fractional validation requirement from the out-of-range boundary check. The test suite retains comprehensive coverage of fractional `startTime`, `endTime`, `currentTime`, and `duration`.

---

## 3. Lightweight Static Security Inspection (SAST)

Static code analysis was performed as a **lightweight static security inspection** using targeted pattern matching (grep, AST syntax checks, ESLint) and manual line-by-line inspection across all files under `src/`, rather than a comprehensive, commercial-grade automated SAST scanner (such as SonarQube, Snyk Code, or Checkmarx).

### 3.1 Static Inspection Areas and Results

| Vulnerability Category | Inspected Sinks / Patterns | Method / Command | Findings / Evidence | Status |
| :--- | :--- | :--- | :--- | :---: |
| **Cross-Site Scripting (XSS)** | `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write` | `grep -rn "dangerouslySetInnerHTML\|innerHTML\|outerHTML\|document\.write" src/` | **Zero occurrences.** All dynamic output in `App.tsx` and `AvailabilityResult.tsx` renders through standard React JSX text nodes, auto-escaped by React. | **PASS** |
| **Code Injection / Dynamic Eval** | `eval()`, `Function()`, `setTimeout(string)`, `setInterval(string)` | `grep -rn "eval(\|new Function(" src/` | **Zero occurrences.** No dynamic code compilation or string evaluation. | **PASS** |
| **Hardcoded Secrets & API Keys** | API keys, bearer tokens, passwords, database URLs, `.env` files | `grep -rni "apiKey\|api_key\|password\|secret\|token\|bearer" src/` | **Zero occurrences.** No secrets, credentials, or `.env` files exist in the repository. | **PASS** |
| **Unsafe URL Redirection** | `window.location`, `href` manipulation, `target="_blank"` without `rel` | Source inspection of `App.tsx`, `AvailabilityResult.tsx` | **Zero occurrences.** No external links or programmatic redirects exist. | **PASS** |
| **Browser Storage Exposure** | `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie` | `grep -rni "localStorage\|sessionStorage\|indexedDB\|cookie" src/` | **Zero occurrences.** Application state is stored purely in transient React component state (`useState`). | **PASS** |
| **External Network Sinks** | `fetch()`, `axios`, `XMLHttpRequest`, `WebSocket` | `grep -rni "fetch(\|axios\|XMLHttpRequest\|WebSocket" src/` | **Zero occurrences.** No outbound network traffic is initiated. | **PASS** |
| **Unsafe Error Handling** | Stack trace leakage, raw error exposure to UI | Source inspection of `App.tsx:105-111` | Explanations catch errors and render sanitized deterministic fallbacks. Availability logic returns structured error objects. | **PASS** |

---

## 4. Software Composition Analysis (SCA)

Third-party dependencies were audited using `npm audit` to identify vulnerabilities across the dependency tree.

### 4.1 Production Dependencies Scan

```bash
npm audit --omit=dev
```
* **Production Dependencies Result:** **1 High Severity Vulnerability**
  * **Package:** `ws@8.18.3` (affected: `8.0.0 - 8.20.1`)
  * **Advisories:**
    * [GHSA-58qx-3vcg-4xpx](https://github.com/advisories/GHSA-58qx-3vcg-4xpx): Uninitialized memory disclosure.
    * [GHSA-96hv-2xvq-fx4p](https://github.com/advisories/GHSA-96hv-2xvq-fx4p): Memory exhaustion DoS from tiny fragments.
  * **Dependency Path:** `vite-react-typescript-starter` $\rightarrow$ `@supabase/supabase-js@2.57.4` $\rightarrow$ `@supabase/realtime-js@2.15.5` $\rightarrow$ `ws@8.18.3`
  * **Runtime Exposure Analysis:** `@supabase/supabase-js` is listed in `package.json` under `"dependencies"`, but static analysis confirms zero imports or usages throughout `src/`. Vite tree-shaking completely excludes Supabase and `ws` from compiled production bundles (`dist/assets/index-*.js`). Therefore, based on empirical source and build inspection, there is **limited observed runtime exposure** in client browser sessions. However, retaining an unused dependency in the lockfile maintains an unnecessary supply-chain footprint.

### 4.2 Full Dependency Scan (Including devDependencies)

```bash
npm audit
```
* **Full Dependency Result:** **25 Vulnerabilities** (2 low, 7 moderate, 14 high, 2 critical)
  * **Severity Distribution:**
    * **Critical (2):** `tinypool` (prototype pollution gadget to RCE in test runner workers).
    * **High (14):** `ws` (1), `brace-expansion` (2), `browserslist` (1), `minimatch` (3), `nanoid` (1), `picomatch` (1), `postcss` (2), `rollup` (1), `source-map-js` (1).
    * **Moderate (7):** `@babel/helpers` (1), `@humanfs/node` (1), `@vitest/mocker` (2), `ajv` (1), `postcss-selector-parser` (1), `yaml` (1).
    * **Low (2):** `@babel/core` (1), `@eslint/plugin-kit` (1).
  * **Developer Environment & CI/CD Impact:** While development dependencies are not compiled into client production bundles, vulnerabilities in development packages (such as `tinypool`, `rollup`, `postcss`, and `vitest`) **may affect developer workstations, local build processes, and CI/CD pipelines** (e.g. potential worker pollution or arbitrary file reads during testing or compilation).
  * **Remediation Constraint:** In accordance with `AGENTS.md`, AI agents are strictly prohibited from modifying dependencies (`package.json`, `package-lock.json`).

---

## 5. Security-Oriented Runtime Testing

Because no dedicated browser penetration scanner (such as OWASP ZAP or Burp Suite) was executed against an active browser instance, this activity is labeled as **security-oriented runtime unit and domain-function testing**, not a full browser-based DAST scan.

### 5.1 Runtime Test Results Matrix

| Test Case | Injected Payload | Observed Return Object | Exception / Crash? | Security Evaluation |
| :--- | :--- | :--- | :---: | :---: |
| **Blank / Missing Input** | `startTime: NaN` | `{ available: false, reasonCode: 'BLANK_INPUT', reason: 'Enter a value for every time field.' }` | None (0) | **PASS** — Caught without crash |
| **Negative Start Time** | `startTime: -10` | `{ available: false, reasonCode: 'OUT_OF_RANGE', reason: 'Times must be between 0 and 1440 minutes.' }` | None (0) | **PASS** — Boundary enforced |
| **Negative Reference Time**| `currentTime: -1` | `{ available: false, reasonCode: 'OUT_OF_RANGE', reason: 'Times must be between 0 and 1440 minutes.' }` | None (0) | **PASS** — Clock bounds enforced |
| **Fractional Minute (REV-01)**| `startTime: 660.5` | `{ available: false, reasonCode: 'OUT_OF_RANGE', reason: 'Times must be whole numbers between 0 and 1440 minutes.' }` | None (0) | **PASS** — Type contract enforced |
| **Fractional Duration** | `duration: 60.5` | `{ available: false, reasonCode: 'OUT_OF_RANGE', message: 'Times must be whole numbers between 0 and 1440 minutes.' }` | None (0) | **PASS** — Contract adapter enforced |
| **Extremely Large Number** | `startTime: 1e20` | `{ available: false, reasonCode: 'OUT_OF_RANGE', reason: 'Times must be between 0 and 1440 minutes.' }` | None (0) | **PASS** — Overflow prevented |
| **Max Safe Integer** | `Number.MAX_SAFE_INTEGER` | `{ available: false, reasonCode: 'OUT_OF_RANGE', reason: 'Times must be between 0 and 1440 minutes.' }` | None (0) | **PASS** — Range bounds enforced |
| **Infinity** | `startTime: Infinity` | `{ available: false, reasonCode: 'OUT_OF_RANGE', reason: 'Times must be between 0 and 1440 minutes.' }` | None (0) | **PASS** — Finiteness enforced |
| **Duration Cap** | `startTime: 660, end: 800` | `{ available: false, reasonCode: 'EXCEEDS_MAX_DURATION', reason: 'Booking cannot exceed 120 minutes.' }` | None (0) | **PASS** — AC2 cap enforced |
| **Blocked Room** | `roomBlocked: true` | `{ available: false, reasonCode: 'ROOM_BLOCKED', reason: 'Room is blocked.' }` | None (0) | **PASS** — AC3 lock enforced |
| **Past Start Time** | `startTime: 500` ($< 540$) | `{ available: false, reasonCode: 'START_BEFORE_NOW', reason: 'Start time must be after the current time.' }` | None (0) | **PASS** — Clock precedence enforced |
| **Cleared UI Input (REV-02)**| Input field set to `""` | `minutesToHHMM(NaN)` returns `""` (no `"NaN:NaN"`) | None (0) | **PASS** — UI hint sanitized |

### 5.2 Combined Invalid-Input Priority Scenarios

An empirical investigation was conducted to determine validation precedence when multiple invalid inputs are supplied simultaneously:

1. **Combined Scenario C1 — Fractional Duration with NaN Start Time:**
   - **Inputs:** `startTime: NaN`, `duration: 60.5`, `currentTime: 540`, `roomBlocked: false`.
   - **Observed Output:** `{ available: false, reasonCode: 'OUT_OF_RANGE', message: 'Times must be whole numbers between 0 and 1440 minutes.' }`.
   - **Priority Comparison:** In `checkAvailabilityContract()`, the duration integer check executes at the adapter boundary before computing `endTime = startTime + duration` and delegating to `checkAvailability()`. Consequently, `OUT_OF_RANGE` is emitted before `validateTimeInputs()` can check for `NaN` (`BLANK_INPUT`).
2. **Combined Scenario C2 — Fractional Duration with Negative Reference Clock:**
   - **Inputs:** `startTime: 660`, `duration: 60.5`, `currentTime: -1`, `roomBlocked: false`.
   - **Observed Output:** `{ available: false, reasonCode: 'OUT_OF_RANGE', message: 'Times must be whole numbers between 0 and 1440 minutes.' }`.
   - **Priority Comparison:** Both conditions map to `reasonCode: 'OUT_OF_RANGE'`. The adapter's whole-numbers message takes precedence over the negative clock range message.
3. **Combined Scenario C3 — Fractional Duration with Out-of-Range Start Time:**
   - **Inputs:** `startTime: 1500`, `duration: 60.5`, `currentTime: 540`, `roomBlocked: false`.
   - **Observed Output:** `{ available: false, reasonCode: 'OUT_OF_RANGE', message: 'Times must be whole numbers between 0 and 1440 minutes.' }`.
   - **Priority Comparison:** The adapter's whole-numbers check evaluates before `startTime > 1440` is evaluated in the domain validator.

### 5.3 Limitations & Pending Manual Verifications
Actual graphical layout rendering on physical mobile viewports ($375\text{px}$), live network monitoring via browser developer tools (Network tab), and interactive browser input fuzzing are **marked as pending manual verification**, as automated headless test runners (`jsdom`) do not simulate physical display geometry or network device adapters.

---

## 6. Appsmith Low-Code Security Assessment Guide

Because the automated agent does not have access to your private Appsmith account or credentials, the student developer must manually perform this security review:

### 6.1 Manual Security Verification Checklist

| Security Dimension | Verification Target | Academic Demonstration Context | Student Verification Instructions |
| :--- | :--- | :--- | :--- |
| **Application Visibility** | Public vs. Private | For a fictional academic demo with no private data, **public visibility may be acceptable**. | Open **Share** settings $\rightarrow$ Check and document the actual configured visibility (Public or Private). |
| **User Access Control** | Workspace Permissions | Access restricted to student account. | Verify no unauthorized collaborator emails are granted Edit rights. |
| **Data Sources & Queries**| Connected Datasources | **No live datasources.** | Check the **Datasources** tab $\rightarrow$ Confirm zero external databases, PostgreSQL, or REST datasources exist. |
| **Credentials & Secrets** | Hardcoded Tokens | Zero secrets in JSObjects. | Inspect `BookingLogic` $\rightarrow$ Confirm no passwords, Bearer tokens, or API keys exist. |
| **Input Validation** | Widget Text Sanitization | Non-numeric / empty text handled. | Enter letters (e.g. `"abc"`) into `StartTimeInput` $\rightarrow$ Confirm application shows error and does not crash. |
| **Read-Only Behavior** | Fictional In-Memory Data | Pure calculation; no updates. | Confirm `checkAvailability()` only returns an object and does not write to datasources. |
| **External API Calls** | Network Requests | Zero external HTTP requests. | Inspect **Queries / APIs** $\rightarrow$ Confirm zero outbound API queries are configured. |

---

## 7. AI Agent Security and Governance (AntiGravity Assessment)

Using autonomous AI coding agents introduces specific security and governance risks that require distinguishing technical controls from policy rules:

### 7.1 Technical Controls vs. Documented Operational Policies

| Governance Dimension | Technically Enforced Control | Documented Policy Rule (`AGENTS.md`) | Risk Evaluation & Human Oversight |
| :--- | :--- | :--- | :--- |
| **Filesystem Access** | Sandboxed to workspace, `/tmp`, and brain directory. Host root directories (`/etc`, `/usr/bin`) cannot be overwritten. | Prohibits modifying `.bolt/`, archives, mutation logs, or files outside `src/`. | **Medium Risk:** Policy relies on agent instruction adherence; human must audit git diff before commits. |
| **Terminal & Network Access** | Sandbox observed to block standard external network resolution (`getaddrinfo ENOTFOUND`). Elevated commands require user authorization. | Prohibits running `npm run dev`, deployment commands, or external network requests. | **Low Risk:** Outbound internet calls cannot execute silently without user authorization prompt. Note: DNS resolution failure alone does not prove complete low-level network isolation. |
| **Credential Protection** | No host environment credentials or tokens injected into the sandbox. | Prohibits reading, printing, or creating secrets, API keys, or `.env` files. | **Low Risk:** Repository contains no secrets; agent has no access to external keychains. |
| **Dependency Governance** | Agent can execute `package.json` writes within sandbox if instructed. | Strictly prohibits installing, removing, or updating dependencies (`npm audit fix`). | **High Governance Importance:** Policy strictly mandates stopping and requesting owner approval before dependency changes. |
| **Destructive Git Operations** | Standard sandbox allows local git commands. | Prohibits `git reset --hard`, history rewrites, and modifying baseline tags (`assignment-05-baseline`). | **High Governance Importance:** Human oversight is required to reject destructive branch operations. |
| **Prompt Injection from Repo** | Untrusted files are read as text data via tool calls. | Agent ignores conflicting instructions inside untrusted archives or external logs. | **Medium Risk:** Malicious prompts inside untracked files cannot execute code directly without agent tool action. |

---

## 8. Security Risk Register

| Finding ID | Vulnerability / Risk | Severity | Affected Component | Status | Recommended Mitigation | Remaining Risk |
| :---: | :--- | :---: | :--- | :---: | :--- | :--- |
| **SEC-01** | `ws` High Severity Vulnerability ([GHSA-58qx-3vcg-4xpx](https://github.com/advisories/GHSA-58qx-3vcg-4xpx)) | **Medium** | `package.json` (`@supabase/supabase-js`) | **CONFIRMED (SCA)** | Remove unused `@supabase/supabase-js` upon owner signoff. | Limited observed runtime exposure in client bundle (`dist/`). |
| **SEC-02** | Development Toolchain Vulnerabilities (24 advisories) | **Low** | `devDependencies` (`tinypool`, `rollup`, `postcss`) | **CONFIRMED (SCA)** | Update development toolchain in an isolated maintenance branch. | May affect developer machines or CI/CD pipelines. |
| **SEC-03** | Agent Dependency Modification Risk | **Medium** | AI Agent Harness | **CONFIRMED (GOV)** | Enforce mandatory human approval checkpoints before `npm install/ci`. | Residual risk governed by human review. |
| **SEC-04** | Low-Code App Exposure on Cloud Platform | **Low** | Appsmith Cloud Workspace | **UNVERIFIED (MANUAL)** | Verify actual visibility; acceptable for fictional academic demo. | Low if workspace sharing is managed. |

---

## 9. Final Verification Results

All automated quality and security regression suites were executed:

```text
RUN v2.1.9 /Users/aruzhanmedetkhan/Downloads/project 3

✓ src/lib/booking.test.ts (25 passed)
✓ src/lib/contract.test.ts (10 passed)
✓ src/lib/requirements.test.ts (9 passed)
✓ src/lib/assignment06-task05.test.ts (17 passed)
✓ src/lib/roomFilters.test.ts (9 passed)
✓ src/lib/assignment06-regression.test.ts (8 passed)
✓ src/lib/explanation.test.ts (32 passed)
✓ src/App.test.tsx (10 passed)
✓ src/App.assignment06.test.tsx (2 passed)
✓ src/App.task05.test.tsx (1 passed)

Test Files  10 passed (10)
     Tests  123 passed (123)
  Duration  1.43s
```

* **`npm run typecheck`:** Exit code 0 (0 errors).
* **`npm run lint`:** Exit code 0 (0 lint errors).
* **`npm run build`:** Exit code 0 (Production bundle built in 990ms).

---

## 10. Required Screenshot Instructions for Task #06

Capture the following screenshots to substantiate Task #06 in your submission:

1. **Lightweight Static Analysis Inspection:**
   - Terminal command: `grep -rn "dangerouslySetInnerHTML\|innerHTML\|eval(" src/`
   - Captures: Terminal showing zero unsafe DOM sinks found in `src/`.
2. **Production Dependency SCA:**
   - Terminal command: `npm audit --omit=dev`
   - Captures: Output showing the 1 advisory in `ws` via Supabase.
3. **Full Dependency SCA:**
   - Terminal command: `npm audit`
   - Captures: Summary table showing 25 vulnerabilities in dev dependencies.
4. **Automated Quality & Security Test Suite:**
   - Terminal command: `npm run test`
   - Captures: 10 test files passed, 123/123 tests passing.
5. **Appsmith Visibility Settings (Manual):**
   - Appsmith workspace screenshot showing **Share** settings and the actual configured visibility status.
6. **Task #06 Documentation:**
   - Markdown view of [`docs/assignment06/task06-security-assessment.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/assignment06/task06-security-assessment.md).
