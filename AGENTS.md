# Project
Smart Campus Room Availability Checker: a client-only, single-page React app where students pick a study room and check whether it is free for a requested time.

- Booking data is fictional. Do not add real people, real bookings, or real room data.
- No backend, no login or registration, no database. Do not add any of these unless the owner explicitly changes this section.
- Open question: the platform guidance mentions a database for persistence. This project's scope says no database. The owner must decide which applies (see Open Questions).

# Project Structure
- src/main.tsx: app entry point.
- src/App.tsx: main page; owns the form state and the check button.
- src/components/AvailabilityResult.tsx: availability result card.
- src/components/ExplainSection.tsx: optional AI explanation UI card.
- src/components/NumberField.tsx: labelled number input with optional hint.
- src/components/RoomList.tsx: selectable list of matching rooms.
- src/lib/availability.ts: booking rules (checkAvailability, minutesToHHMM, constants).
- src/lib/explanation.ts: explanation contracts, input validator, local mock LLM adapter, and deterministic fallback.
- src/lib/roomFilters.ts: attendee and equipment filtering.
- src/lib/rooms.ts: fictional rooms, equipment options, and bookings.
- src/lib/*.test.ts, src/lib/explanation.test.ts, src/App.test.tsx: automated tests.
- src/lib/booking.baseline.txt: recorded output of an earlier test run. Keep as-is.
- src/index.css, tailwind.config.js, postcss.config.js, vite.config.ts, tsconfig*.json, eslint.config.js: build and style configuration.
- Root archives and logs (bug-detector-archive.zip, bug-detector.zip/, practice07-mutation-log.md): unrelated to the app. Do not edit or delete.
- .bolt/: platform configuration. Do not edit.
- Note on Explanations: The explanation feature provides optional student-friendly explanations using a local mock LLM adapter and deterministic fallback. Explanations cannot change or override the authoritative booking availability result from checkAvailability().

# Commands
Run these from the project root. Use them to verify every change.
- npm ci: restores locked dependencies from package-lock.json in a clean environment. Dependency installation requires explicit human approval when operating under restricted agent permissions.
- npm run test: runs all automated tests (vitest).
- npm run typecheck: TypeScript check of the app code.
- npm run lint: ESLint over the project.
- npm run build: production build (writes dist/).
- Do not run npm run dev. It is blocked in this environment.

# Acceptance Criteria
These are the criteria the project is checked against. Their wording is taken from the test labels; the owner has not supplied a separate specification.
- AC1: Start and end times must be within 0 to 1440 minutes, end must be later than start, and start must be later than the current time.
- AC2: A booking may last at most 120 minutes; exactly 120 is allowed.
- AC3: A blocked room is unavailable.
- AC4: A requested time must not overlap an existing booking. Touching a booking's edge is allowed.
- AC5: Existing booking data and the constants (EXISTING_BOOKING, MAX_DURATION, MINUTES_IN_DAY) must not be changed by a check.
- AC6: Input validation and a responsive layout on mobile and desktop. Input validation: invalid time input (blank, negative, above 1440) must show a clear message and must not be silently corrected (see the R1 tests). Responsive layout: the page uses breakpoints (for example sm:) but has no automated test or recorded browser check yet. Treat the responsive part as unverified until one exists.
- Every change must keep AC1 to AC6 passing. Do not weaken, remove, or relabel an AC test to make a change pass.
- Changing an AC's meaning requires owner approval.

# Permitted AI-Agent Actions
- Read project files.
- Edit files under src/ to fix defects or add tests, following the Engineering Rules.
- Add regression tests for every defect fix.
- Run the four commands above.
- Update this AGENTS.md when the owner asks.

# Prohibited AI-Agent Actions
- Do not read, print, create, or commit credentials, API keys, tokens, or .env values. Do not place secrets in source files.
- Do not make external LLM API calls (e.g., OpenAI, Gemini, Anthropic) or add live AI API keys or external AI dependencies.
- Do not install, remove, upgrade, or pin dependencies (package.json, package-lock.json).
- Do not change build, lint, test, TypeScript, Tailwind, Vite, or .bolt configuration.
- Do not delete any file. Do not delete or edit the archives or logs listed above.
- Do not change, remove, or relabel acceptance criteria or existing tests. Do not remove existing tests.
- Do not add a backend, login, registration, or database.
- Do not create real bookings or real data.
- Do not run deployment, publishing, or any command that sends data outside the project.
- Do not merge, push, or deploy.
- Do not run destructive Git commands such as git reset --hard and git clean -fd.
- Do not run git commands that rewrite history, including rewriting the baseline commit b68b78f.
- Do not delete, move, or modify the baseline tag assignment-05-baseline.

# Human Approval Required
Stop and ask the owner before:
- Any dependency change (including running npm install or npm ci).
- Any file deletion.
- Any change to an acceptance criterion or to the project scope above.
- Merging, pushing, deploying, or any change to Git history.
- Any change to configuration files.

# Engineering Rules
- Make the smallest change that solves the task.
- Keep functions simple and avoid unnecessary abstraction.
- Do not silently correct user input. Report invalid input with a clear message.
- Do not modify the original booking data.
- Preserve the existing UI look, layout, and responsive behaviour.
- Import project modules with the @/ alias (maps to src/).

# Verification
- Run npm run test, npm run typecheck, npm run lint, and npm run build before reporting a change as complete.
- Add regression tests for every bug fix.
- Do not claim a check passed unless it was run in this session.

# Reporting Requirements
Every agent report must include:
- Exact list of changed files.
- Why each change was necessary.
- Exact results of each command, including test counts.
- Remaining limitations and anything not verified (for example, browser or mobile checks that were not run).

# Open Questions
- Database: keep "no database" (current scope) or allow Supabase persistence? Owner decision required.
- Full AC1 to AC6 specification: the owner should confirm the wording, especially AC6.
- Mobile check: is a browser or device check required for AC6's responsive layout?
- Branch rule: which branch do agents work on, and who merges?
