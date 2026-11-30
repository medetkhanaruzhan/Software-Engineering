# Practice #12 — Task #06: Compare Engineering Effort

**Project:** Smart Campus Room Availability Checker  
**Student:** Medetkhan Aruzhan  
**Date:** November 25, 2026  
**Document:** `docs/practice12-engineering-comparison.md`  

---

## 1. Objective

The objective of this report is to evaluate and compare the engineering effort required to implement the Smart Campus Room Availability Checker using two distinct software engineering paradigms:

1. **Traditional Code-Based Implementation:** React 18, TypeScript 5, Vite, Tailwind CSS, and Vitest.
2. **Low-Code Implementation:** Appsmith (visual drag-and-drop UI builder with JavaScript Object logic).

This comparison evaluates functional correctness, developer experience, testing capabilities, version control, portability, maintenance, and operational constraints based on actual project artifacts and documented student development experience.

---

## 2. Implementation Overview

### 2.1 Code-Based Implementation (React + TypeScript)
The code-based solution was developed and hardened during previous software engineering laboratory practices. It represents a full client-side single-page application (SPA):
* **Architecture:** Component hierarchy (`App.tsx`, `AvailabilityResult.tsx`, `NumberField.tsx`, `RoomList.tsx`, `ExplainSection.tsx`) with decoupled domain logic modules (`availability.ts`, `roomFilters.ts`, `rooms.ts`, `explanation.ts`).
* **Practice #12 Work:** Rather than rebuilding the application from scratch, I reused the verified codebase and created a minimal compatibility adapter function, `checkAvailabilityContract()`, inside [`src/lib/availability.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L94-L116). This adapter maps $\text{endTime} = \text{startTime} + \text{duration}$ to bridge the existing application interface with the shared contract.
* **Verification Status:** Fully automated with Vitest. All 8 shared contract tests (**8/8 PASS**) in [`src/lib/contract.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/contract.test.ts) and the complete automated project test suite (**93/93 PASS**) pass with zero TypeScript errors and zero ESLint warnings.

### 2.2 Low-Code Implementation (Appsmith)
The low-code solution was created independently in Appsmith to satisfy the same requirements contract ([`docs/practice12-common-contract.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/practice12-common-contract.md)):
* **Architecture:** Form-based UI composed of visual Appsmith widgets:
  - Input field for Current Time (default: $540\text{ min}$)
  - Input field for Start Time
  - Input field for Duration
  - Switch widget for Room Blocked status
  - Primary button to trigger "Check Availability"
  - Display cards/containers showing Room Information (Study Room A-204, Capacity 4, Projector, Whiteboard), Availability Status message, and Reason Code.
* **Logic Implementation:** Business validation rules were implemented using custom JavaScript within an Appsmith JavaScript Object (`JSObject`), executing in the browser runtime.
* **Verification Status:** User-reported manual testing. I executed all eight shared contract scenarios manually through the visual interface, achieving **8/8 PASS**, and collected screenshots as empirical verification evidence.

---

## 3. Engineering Effort Comparison Table

The table below contrasts both approaches across 14 software engineering categories. Each item is classified by evidence type:
* **[Fact]:** Verified technical fact directly supported by repository code, tests, or build outputs.
* **[User-Reported]:** Documented student developer observation from actual building experience.
* **[Assessment]:** Qualitative engineering evaluation based on software engineering principles.

| # | Evaluation Category | React + TypeScript (Code-Based) | Appsmith (Low-Code) |
| :-: | :--- | :--- | :--- |
| **1** | **Setup Effort** | **[Fact]** Requires local Node.js environment, `package.json`, build bundler (Vite), linters (ESLint), and testing frameworks (Vitest).<br/>**[User-Reported]** Setup time was not measured. | **[Fact]** Cloud-hosted or containerized browser platform; no local toolchain installation needed.<br/>**[User-Reported]** Setup time was not measured. |
| **2** | **Implementation Effort** | **[Fact]** Reused existing application; added `checkAvailabilityContract` adapter and contract tests.<br/>**[User-Reported]** Implementation time was not measured. | **[Fact]** Built from scratch in Appsmith visual editor using widgets and JSObject.<br/>**[User-Reported]** Implementation time was not measured. |
| **3** | **UI Development Effort** | **[Fact]** Coded with JSX and Tailwind CSS responsive classes (`grid`, `flex-wrap`, `sm:` breakpoints). Allows granular design control.<br/>**[Assessment]** High initial effort to build custom UI components. | **[User-Reported]** Creating and arranging visual widgets was the most time-consuming activity.<br/>**[Fact]** Assembled via visual drag-and-drop with pre-built form widgets. |
| **4** | **Business Logic Implementation** | **[Fact]** Written in pure, immutable TypeScript functions with strict types (`ReasonCode`, `AvailabilityResult`). Cleanly separated from React UI. | **[Fact]** Written as JavaScript functions inside an Appsmith JSObject referencing widget values (`InputStartTime.text`). Coupled to widget state. |
| **5** | **Debugging Effort** | **[Fact]** Supported by TypeScript compiler, ESLint, Vitest stack traces, and browser dev tools.<br/>**[User-Reported]** Debugging time was not measured. | **[User-Reported]** No debugging errors were encountered during implementation.<br/>**[Fact]** In-browser console and debugger provided by Appsmith environment. |
| **6** | **Testing Effort** | **[Fact]** Fast automated test execution ($1.39\text{ s}$ for 93 tests). Automated regression execution at zero marginal effort. | **[User-Reported]** I manually configured each scenario input, clicked the button, checked outputs, and captured screenshots for all 8 tests. |
| **7** | **Functional Correctness** | **[Fact]** 8/8 contract tests pass (**100% verified** against AC1–AC6 specifications). | **[User-Reported]** 8/8 manual test scenarios passed (**100% verified** against AC1–AC6 specifications). |
| **8** | **Automated Testing Capabilities** | **[Fact]** Native automated test harness (Vitest + jsdom). Runs in CI/CD pipelines on every Git commit. | **[Fact]** No built-in automated unit test suite equivalent to Vitest. Regression verification relies on manual re-testing. |
| **9** | **Customization and Flexibility** | **[Fact]** Unlimited control over layout, custom animations, accessibility (`aria-live`), and code modularity. | **[Assessment]** Constrained by pre-built widget catalog, canvas layout grid, and platform styling themes. |
| **10** | **Version Control** | **[Fact]** Native Git repository with full commit history (`30a71da`), branching, tags (`assignment-05-baseline`), and granular line diffs. | **[Fact]** Platform-managed. Git sync features exist in Appsmith, but were not configured in this project.<br/>**[Assessment]** Difficult to review fine-grained code diffs. |
| **11** | **Portability** | **[Fact]** Completely portable open-source code. Can be hosted on any static web server (Vercel, Netlify, Nginx, GitHub Pages). | **[Fact]** Bound to Appsmith platform runtime or self-hosted Appsmith instances via JSON export. High vendor lock-in. |
| **12** | **Maintainability** | **[Fact]** High maintainability supported by TypeScript static typing, automated regression tests, and modular architecture. | **[Assessment]** Simple for minor widget tweaks; harder to scale as business rules grow complex without automated test guards. |
| **13** | **Deployment** | **[Fact]** `npm run build` compiles static assets (`dist/`) in $978\text{ ms}$; requires hosting setup. | **[Fact]** One-click visual deployment within Appsmith cloud platform. |
| **14** | **Ongoing Costs** | **[Assessment]** Low hosting cost for static files. Tooling (React, Vite, Vitest) is open-source and free.<br/>Exact cloud hosting: *Not evaluated*. | **[Assessment]** Free community tier available; enterprise features, self-hosting compute, or team seats may incur costs.<br/>Pricing: *Not evaluated*. |

---

## 4. Functional Testing Results

Both implementations were evaluated against the identical eight shared test scenarios (**T1–T8**) defined in [`docs/practice12-common-contract.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/practice12-common-contract.md), using the Room A-204 benchmark data (`currentTime = 540`, `existingBookings = [{ start: 600, end: 660 }]`):

| Test ID | Scenario Description | Code-Based Result (React + TypeScript) | Low-Code Result (Appsmith) |
| :---: | :--- | :---: | :---: |
| **T1** | Valid Free Interval (`660–720`) | **PASS** (`AVAILABLE`) | **PASS** (`AVAILABLE`) |
| **T2** | Overlapping Reservation (`630–690`) | **PASS** (`OVERLAPS_EXISTING`) | **PASS** (`OVERLAPS_EXISTING`) |
| **T3** | Blocked Room (`roomBlocked = true`) | **PASS** (`ROOM_BLOCKED`) | **PASS** (`ROOM_BLOCKED`) |
| **T4** | Zero-Minute Duration (`duration = 0`) | **PASS** (`END_BEFORE_START`) | **PASS** (`END_BEFORE_START`) |
| **T5** | Duration Exceeds 120 Min (`duration = 121`) | **PASS** (`EXCEEDS_MAX_DURATION`) | **PASS** (`EXCEEDS_MAX_DURATION`) |
| **T6** | Start Time in the Past (`startTime = 500`) | **PASS** (`START_BEFORE_NOW`) | **PASS** (`START_BEFORE_NOW`) |
| **T7** | Adjacent Non-Overlapping (`541–600`) | **PASS** (`AVAILABLE`) | **PASS** (`AVAILABLE`) |
| **T8** | Data Immutability (`existingBookings`) | **PASS** (`existingBookings` unchanged) | **PASS** (`existingBookings` unchanged) |
| **Summary** | **Overall Shared Contract Pass Rate** | **8 / 8 PASS (100%)** | **8 / 8 PASS (100%)** |
| **Method** | **Testing Infrastructure** | **Automated (Vitest)** | **Manual (User Interface)** |
| **Evidence** | **Verification Artifacts** | Execution exit code 0; test logs | User-collected screenshots |

### Analysis of Testing Infrastructure
* **Automated Regression Testing (React):** Executing `npm run test` validates all 8 shared scenarios and 85 additional unit/integration tests in $1.39\text{ s}$. This provides an instant safety net: any code regression introduced during refactoring is immediately flagged.
* **Manual Functional Testing (Appsmith):** Verifying the Appsmith version required me to manually enter values, toggle the switch, click the button, observe results, and capture screenshots for all eight test cases. While sufficient to prove initial correctness, this manual approach does not scale: future modifications require repeating the entire manual testing protocol.
* **Conclusion:** The two platforms achieved identical functional correctness on the benchmark tests, but their testing infrastructure is not equivalent. React provides automated, continuous regression verification, whereas Appsmith relied entirely on manual verification.

---

## 5. Debugging and Defect Comparison

### 5.1 Code-Based Implementation
* **Observed Defects:** All 8 shared contract tests passed on execution. The full automated suite of 93 tests passed with zero failures. Static analysis with TypeScript and ESLint reported zero errors.
* **Defect Prevention Mechanisms:** Strong typing (`ReasonCode`, `AvailabilityResult`), strict compiler flags (`tsc --noEmit`), and comprehensive automated unit tests prevented syntax and logic regressions.

### 5.2 Appsmith Implementation
* **Observed Defects:** In my development experience, I did not encounter any runtime or debugging errors during the implementation of the JavaScript logic.
* **Manual Verification:** All 8 manual test scenarios produced the expected availability statuses, reason codes, and messages. No unresolved defects were reported during manual testing.

### 5.3 Defect Philosophy Note
It is important to emphasize that passing 8 test scenarios does not prove that either application is completely bug-free. Undetected edge cases (such as edge-of-day boundary handling, string injection, or mobile viewport clipping) may still exist in either platform.

---

## 6. Version Control and Portability

| Dimension | React + TypeScript (Code-Based) | Appsmith (Low-Code) |
| :--- | :--- | :--- |
| **Repository Structure** | Standard Git repository managed in local directory with commit history (`30a71da`), tags, and branches. | Application lives inside the Appsmith database or cloud account as workspace metadata. |
| **Code Review & Diffs** | Granular line-by-line diffs (`git diff`) show exact changes to code, comments, and configurations. | Application changes are visual or captured as complex JSON schema export files. |
| **Git Integration Used** | Primary development and versioning tool throughout all practices. | **Not configured.** While Appsmith offers Git synchronization features, I did not connect a Git remote for this project. |
| **Source Code Ownership** | 100% independent ownership. All code exists as plain text files on disk. | Application structure depends on the Appsmith visual widget model. |
| **Portability & Hosting** | Zero vendor lock-in. Builds into standard HTML/CSS/JS (`dist/`) deployable anywhere. | Tied to an Appsmith environment (cloud or self-hosted Docker container). Migrating to another low-code tool requires rebuilding. |

---

## 7. Cost Considerations

A qualitative evaluation of operational and resource costs:

* **Development Tooling:** Both development environments are accessible without initial licensing fees for academic use. React uses open-source tools (Vite, TypeScript, Vitest). Appsmith provides a free community cloud tier.
* **Hosting and Infrastructure:** 
  - The React app compiles to static files requiring negligible compute resources (can be served on free static hosting tiers).
  - Appsmith requires either the Appsmith cloud service or a dedicated self-hosted server running Docker/Kubernetes, which requires ongoing compute and memory resources.
* **Maintenance & Scalability Costs:**
  - Code-based maintenance requires skilled software developers proficient in TypeScript and React.
  - Low-code maintenance allows non-programmers to adjust visual fields, but complex logic changes still require JavaScript expertise.
* **Pricing Assessment:** Specific subscription pricing tiers or hosting costs were *not evaluated*.

---

## 8. Limitations

This comparative study has several important limitations:

1. **Development Time Not Measured:** Exact development times (setup, UI building, coding, testing) were not recorded for either platform. No quantitative claims about development speed can be made.
2. **Asymmetric Starting Points:** The React application was pre-existing and hardened across multiple earlier practices; for Practice #12, only the contract adapter was added. In contrast, the Appsmith application was assembled from scratch.
3. **Manual vs. Automated Testing:** Appsmith verification was conducted manually by a human student, whereas React verification was executed by an automated test runner.
4. **Limited Test Scope:** Both implementations were evaluated against exactly eight functional scenarios.
5. **Project Complexity:** The application evaluated is a small, client-side room availability checker without backend database persistence or user authentication.
6. **Generalizability:** Observations from this compact utility may not generalize to large enterprise systems with complex databases, high concurrency, or microservice integrations.
7. **No Performance Benchmarking:** Network payload sizes, memory usage, and execution latencies were not benchmarked.

---

## 9. Recommendation

Based on the evidence gathered during this practice, neither approach is universally superior; each serves distinct engineering needs:

### When to Choose React + TypeScript:
* **Complex, Custom UI/UX:** When full control over branding, responsive breakpoints, animations, and accessibility standards is essential.
* **Mission-Critical Business Logic:** When rigorous automated unit testing, regression suites, and static type-checking are mandatory to prevent regressions.
* **Long-Term Portability & Code Ownership:** When avoiding vendor lock-in and maintaining Git-based CI/CD workflows are organizational priorities.
* **Static, Lightweight Delivery:** When the application must be distributed as a high-performance, lightweight client bundle.

### When to Choose Low-Code (Appsmith):
* **Internal Tools and Admin Dashboards:** When the goal is to build operational forms, inventory viewers, or internal company portals quickly.
* **Rapid Prototyping:** When validating user requirements or business workflows before investing in custom engineering.
* **Visual Data Binding:** When teams want to bind UI widgets directly to databases or REST APIs without writing boilerplate state management code.
* **Small Teams with Limited Frontend Expertise:** When teams want to minimize frontend build tool configurations.

---

## 10. Conclusion

In Practice #12, I successfully implemented and verified the Smart Campus Room Availability Checker using both traditional code-based (React + TypeScript) and low-code (Appsmith) approaches. 

Both implementations achieved **8/8 passing results** on the shared functional contract scenarios, proving that both paradigms are capable of accurately enforcing the required booking rules (AC1–AC6). 

The primary engineering trade-off observed is between **development immediacy** and **long-term engineering rigor**:
* **Appsmith** provided an intuitive visual interface where I could assemble form widgets and bind logic without configuring build pipelines, though manually positioning widgets was the most time-consuming step and regression verification was manual.
* **React + TypeScript** required managing build tooling and writing custom CSS, but provided superior architectural control, complete code ownership, and a powerful automated testing harness that verified 93 test cases in under two seconds.

Choosing between traditional code and low-code should therefore be driven by testing requirements, customization needs, and long-term maintenance constraints rather than initial build convenience alone.
