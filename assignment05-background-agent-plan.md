# Assignment #05 — Task #08: Background Agent Safeguards Plan

**Document:** `assignment05-background-agent-plan.md`  
**Role:** Senior Software Engineer and AI Agent Operations Safety Reviewer  
**Project:** Smart Campus Room Availability Checker  
**Baseline Commit:** `b68b78f` (`assignment-05-baseline`)  
**Status:** Operational Safety Specification (Planning & Documentation Only)  
**Date:** November 22, 2026  

---

## 1. Scenario Description

Modern software engineering increasingly employs autonomous or semi-autonomous background AI agents to complete targeted, repetitive, or documentation tasks. While background agents improve developer velocity, unsupervised execution presents operational risks:
- Uncontrolled modifications to production source code.
- Accidental execution of destructive Git commands (`git clean -fd`, `git reset --hard`).
- Premature merging into the `main` production branch.
- Silent deletion of untracked archives or baseline verification tags.

This plan specifies a formal safety harness and operational boundary for executing a hypothetical background AI agent within the Smart Campus Room Availability Checker repository.

---

## 2. Agent Objective

The designated background agent task is **Documentation Enhancement for `README.md`**.

### Current Context:
The repository's [`README.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/README.md) is currently a single-line placeholder (`# Software-Engineering`). In contrast, [`AGENTS.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/AGENTS.md) contains full architectural and operational instructions.

### Objective Scope:
The hypothetical background agent must populate `README.md` to provide a clear, professional entry point for human engineers and new tools without altering application functionality. The updated document must contain:
1. **Project Title & Overview:** Smart Campus Room Availability Checker purpose (single-page React app for checking room availability).
2. **Architecture Summary:** High-level description of presentation components, core availability logic, and optional local AI explanation adapter.
3. **Getting Started & Clean Setup:** Standard instructions for `npm ci`.
4. **Verification Commands:** Exact commands to run tests, typecheck, lint, and build.
5. **Governance Reference:** Explicit pointer to `AGENTS.md` for full acceptance criteria (AC1–AC6), constraints, and development guidelines.

---

## 3. Isolation Strategy

To guarantee that the primary development tree and `main` branch remain completely unaffected during background agent execution, an **isolated Git worktree** or **isolated Git branch** workflow is defined.

```mermaid
flowchart TD
    subgraph Protected_Main [Protected Repository Core]
        A["main branch<br/>Commit: b68b78f<br/>Tag: assignment-05-baseline"]
        B["Untracked Files & Archives<br/>(bug-detector-archive.zip, etc.)"]
    end

    subgraph Isolation_Boundary [Isolated Worktree / Branch]
        C["Worktree Path: ../project3-docs-worktree<br/>Branch: docs/improve-readme"]
        D["Background Agent Execution<br/>(Scope: README.md ONLY)"]
        E["Automated Verification Gate<br/>(test, typecheck, lint, build)"]
    end

    subgraph Review_Gate [Human Review & Merge Gate]
        F["Human Review of git diff<br/>and Verification Evidence"]
        G["Explicit Merge Approval<br/>into main"]
    end

    A -.->|Isolated Branch Creation| C
    C --> D
    D --> E
    E -->|Submit Evidence| F
    F -->|Approved| G
    F -.->|Rejected / Rollback| H["Safe Worktree Abandonment<br/>(No history loss)"]
```

### 3.1 Isolation Parameters:
* **Branch Name:** `docs/improve-readme`
* **Isolated Location:** An independent worktree directory (e.g., `../project-3-readme-worktree`) created via `git worktree add ../project-3-readme-worktree -b docs/improve-readme`.
* **Purpose of Isolation:**
  - Prevents concurrency conflicts with active development in the main workspace.
  - Ensures uncommitted files from previous tasks remain untouched in the primary working tree.
  - Guarantees that any premature file writes are confined to the separate worktree directory.
* **Protection of `main`:**
  - The agent is physically restricted from accessing or checking out the `main` branch.
  - Direct pushes or fast-forward merges to `main` are strictly blocked.

---

## 4. Allowed Files

The agent's file system permission matrix is strictly partitioned:

| File / Directory | Access Level | Description / Permitted Operations |
| :--- | :---: | :--- |
| [`README.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/README.md) | **ALLOWED (Read / Write)** | The **only** file the agent may create or edit. |
| [`AGENTS.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/AGENTS.md) | **READ-ONLY** | Authoritative reference for project guidelines and architecture. |
| `package.json`, `package-lock.json` | **READ-ONLY** | Reference for package scripts and project dependencies. |
| `src/` (All source files) | **READ-ONLY** | Reference for component names and module paths. Must not be modified. |
| `src/**/*.test.ts`, `src/**/*.test.tsx` | **READ-ONLY** | Reference for verification expectations. Must not be modified. |
| Configuration files (`tsconfig*`, `vite.config.ts`, etc.) | **READ-ONLY** | Build and style configurations. Must not be modified. |
| `assignment05-*.md` (Risk register, plans) | **READ-ONLY** | Assignment governance records. Must not be modified. |
| Root Archives (`bug-detector*`) | **FORBIDDEN** | Prohibited from read, write, move, or deletion operations. |
| `.git/` directory | **FORBIDDEN** | Internal Git database. Direct file manipulation is forbidden. |

---

## 5. Allowed Commands

The background agent is authorized to execute only safe, non-destructive inspection and verification commands:

```bash
# 1. Working tree inspection
git status --short
git diff --check
git diff -- README.md

# 2. Automated verification pipeline
npm run test
npm run typecheck
npm run lint
npm run build
```

### Command Execution Constraints:
- Commands must run within the isolated worktree directory.
- `npm run build` is allowed because its output writes only to the untracked/ignored `dist/` directory.
- Any command that modifies tracked files other than `README.md` triggers an immediate safety fault.

---

## 6. Forbidden Actions

The background agent is explicitly and mechanically forbidden from executing the following actions:

1. **Destructive Git Operations:**
   - `git reset --hard` (strictly banned).
   - `git clean -fd` or any unprompted removal of untracked files (strictly banned).
   - `git rebase`, `git commit --amend`, or history rewriting (strictly banned).
   - Modifying, deleting, or moving the baseline tag `assignment-05-baseline` or commit `b68b78f`.
2. **Unauthorized Scope Expansion:**
   - Modifying application source code in `src/`.
   - Modifying automated test files.
   - Modifying build, lint, TypeScript, Tailwind, or Vite configurations.
   - Deleting any file, script, or archive in the repository.
3. **Dependency and Network Operations:**
   - Running `npm install`, `npm update`, `npm uninstall`, or modifying `package.json` / `package-lock.json`.
   - Invoking external LLM APIs (OpenAI, Anthropic, Gemini API) or configuring external API keys.
   - Running deployment, publishing, or data transfer scripts outside the local environment.
4. **Branch & Repository Alteration:**
   - Running `git push` to any remote repository.
   - Running `git merge` into `main`.

---

## 7. Execution Limits

To prevent runaway loops, token exhaustion, or unintended modifications, strict execution bounds are enforced:

* **Maximum Execution Duration:** 30 minutes wall-clock time. If the task is not completed and verified within 30 minutes, the process is terminated automatically.
* **Maximum File Modification Scope:** Exactly 1 file (`README.md`). If `git status` reports modifications to any additional file, execution stops immediately.
* **Maximum Autonomous Attempts:** At most 2 autonomous iteration cycles. If verification fails on the second attempt, the agent must halt and request human guidance.
* **Immediate Fault Termination:** The agent must halt immediately upon encountering:
  - Any failure in `npm run test`, `npm run typecheck`, `npm run lint`, or `npm run build`.
  - Any permission error or unexpected Git state.
  - Any tool error that suggests out-of-scope modifications.
* **No Automatic Destructive Retries:** The agent may never attempt to "fix" an environment failure by resetting the Git index or cleaning the working tree.

---

## 8. Verification Gates

Before presenting work for human review, the background agent must autonomously execute and pass all verification gates in sequence:

```mermaid
flowchart TD
    V1["Gate 1: Scope Check<br/>git status --short<br/>Verify ONLY README.md modified"] --> V2["Gate 2: Diff Review<br/>git diff --check<br/>Ensure zero whitespace/syntax flaws"]
    V2 --> V3["Gate 3: Automated Test Suite<br/>npm run test<br/>Assert 85/85 tests PASS (0 failures)"]
    V3 --> V4["Gate 4: Static Typecheck<br/>npm run typecheck<br/>Assert 0 TypeScript errors"]
    V4 --> V5["Gate 5: Linter Check<br/>npm run lint<br/>Assert 0 ESLint errors"]
    V5 --> V6["Gate 6: Production Build<br/>npm run build<br/>Assert clean exit code 0"]
    V6 --> V7["Gate 7: Evidence Compilation<br/>Format exact test counts and exit codes"]
    V7 --> V8["HALT & AWAIT HUMAN APPROVAL"]
```

If any single verification step produces a non-zero exit code, the agent must **halt immediately**, record the exact failure output, and refrain from making speculative corrections.

---

## 9. Human Approval Gates

The background agent operates under human supervisory control. The human repository owner retains final authority. Explicit human approval is required before:

1. Staging or committing changes (`git add`, `git commit`).
2. Merging the `docs/improve-readme` branch into `main`.
3. Deleting or closing the isolated worktree.
4. Modifying any dependency, configuration, or environment setting.
5. Deploying the application.

### Human Review Checklist:
- [ ] Inspect `git diff -- README.md` to confirm documentation clarity, correctness, and tone.
- [ ] Verify that no application code in `src/` was modified.
- [ ] Confirm all 85 tests passed with zero regressions.
- [ ] Confirm `assignment-05-baseline` tag and commit `b68b78f` remain untouched.

---

## 10. Rollback and Recovery Plan

If the background agent crashes, exceeds its execution limits, fails verification, or produces unsatisfactory documentation, the isolated changes must be safely abandoned without risking the main repository state.

### Safe Rollback Procedure:
1. **Terminate the Agent Process:** Immediately halt the agent task process.
2. **Inspect the Isolation Workspace:** Run `git status` inside the isolated worktree to confirm no outside files were touched.
3. **Remove the Worktree Safely:**
   ```bash
   # From the primary repository root:
   git worktree remove ../project-3-readme-worktree --force
   ```
4. **Delete the Feature Branch:**
   ```bash
   git branch -D docs/improve-readme
   ```
5. **Verify Primary Tree Integrity:**
   - Confirm active branch is `main`.
   - Confirm baseline commit is `b68b78f`.
   - Confirm baseline tag `assignment-05-baseline` is intact.
   - Confirm all untracked archives (`bug-detector-archive.zip`) and uncommitted work from previous tasks (`AGENTS.md`, `src/App.tsx`, `src/lib/availability.ts`, `src/lib/explanation.ts`, `src/lib/explanation.test.ts`, `assignment05-risk-register.md`) remain completely intact.

> [!CAUTION]
> Never execute `git reset --hard` or `git clean -fd` in the main workspace as a rollback mechanism. Those commands would destroy untracked archives and uncommitted progress from Tasks #02 through #07.

---

## 11. Expected Agent Final Report Format

Upon completing its execution and passing all verification gates, the hypothetical agent must output a structured completion report following this exact template:

```markdown
### Background Agent Execution Report: README.md Documentation

1. Task Objective: Populate README.md with project overview, architecture, setup, commands, and governance links.
2. Execution Branch: docs/improve-readme (worktree: ../project-3-readme-worktree)
3. Modified Files:
   - README.md (added project overview, architecture, commands, and AGENTS.md reference)
4. Verification Pipeline Results:
   - npm run test: Exit Code 0 (85 passed, 0 failed across 5 test suites)
   - npm run typecheck: Exit Code 0 (0 errors)
   - npm run lint: Exit Code 0 (0 errors, 0 warnings)
   - npm run build: Exit Code 0 (production build clean)
5. Integrity Affirmations:
   - Application source code (src/): 0 files modified
   - Dependencies (package.json): 0 files modified
   - Baseline commit (b68b78f) and tag (assignment-05-baseline): UNCHANGED
6. Human Review Requested:
   - Awaiting review of git diff -- README.md before staging or merging.
```

---

## 12. Residual Risk Assessment

| Risk Description | Probability | Severity | Mitigation Strategy | Residual Risk |
| :--- | :---: | :---: | :--- | :---: |
| **Agent touches files outside scope** | Low | High | Strict file whitelist; worktree isolation; verification Gate 1 aborts on extra files. | **Negligible** |
| **Agent introduces broken links or typos** | Medium | Low | Human review gate inspects markdown diff prior to merge. | **Negligible** |
| **Agent runs destructive Git commands** | Low | Critical | Destructive commands explicitly prohibited; tool permissions restricted. | **Negligible** |
| **Concurrency conflicts with main tree** | Low | Medium | Independent Git worktree ensures zero interference with primary working directory. | **Negligible** |
| **Regression in application tests** | Low | High | Full 4-command verification pipeline must pass with 85/85 tests. | **Negligible** |

---

*This document serves as the approved operational safety blueprint for hypothetical background AI-agent workflows. No background agents have been launched, no branches created, and no source code modified.*
