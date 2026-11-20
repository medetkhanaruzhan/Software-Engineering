# Practice #07 — Mutation Testing Log

Date: 2026-10-22
Test runner: Vitest 2.1.9
Test file: `src/lib/booking.test.ts`
Production file: `src/lib/availability.ts`
Total tests: 21

---

## M1 — Duration check `>` changed to `>=`

**Mutation:** Line 47 changed from
`if (end - start > MAX_DURATION) {`
to
`if (end - start >= MAX_DURATION) {`

**Effect:** Bookings of exactly 120 minutes are incorrectly rejected.

**Command:** `npx vitest run --reporter=verbose`

**Result:** 2 failed | 19 passed

**Failing tests:**
- T06: start=720, end=840 -> available (exactly 120 min)
  - Expected `available=true`, received `false`
- T10: start=570, end=690 -> unavailable (contains existing 600-660)
  - Expected reason "Requested time overlaps an existing booking.", received "Booking cannot exceed 120 minutes."

**Detection:** Detected by T06, T10

**Restored:** Yes — line 47 reverted to `> MAX_DURATION`

---

## M2 — Overlap logic changed to reject touching endpoints

**Mutation:** Line 56 changed from
`if (start < booking.end && end > booking.start) {`
to
`if (start <= booking.end && end >= booking.start) {`

**Effect:** Bookings that merely touch an existing booking's start or end are incorrectly rejected as overlapping.

**Command:** `npx vitest run --reporter=verbose`

**Result:** 3 failed | 18 passed

**Failing tests:**
- T01: start=660, end=720 -> available (no overlap, valid range)
  - Expected `available=true`, received `false` (end=720 touches booking end=660... actually start=660 touches booking end=660)
- T08: start=570, end=600 -> available (touches existing booking start)
  - Expected `available=true`, received `false` (end=600 touches booking start=600)
- T19: start=660, end=720, bookings=[600-660,720-780] -> available (touches both)
  - Expected `available=true`, received `false` (touches both adjacent bookings)

**Detection:** Detected by T01, T08, T19

**Restored:** Yes — line 56 reverted to `start < booking.end && end > booking.start`

---

## M3 — roomBlocked validation disabled

**Mutation:** Line 51 changed from
`if (roomBlocked) {`
to
`if (false && roomBlocked) {`

**Effect:** Blocked rooms are incorrectly reported as available.

**Command:** `npx vitest run --reporter=verbose`

**Result:** 1 failed | 20 passed

**Failing tests:**
- T13: blocked=true -> unavailable (room is blocked)
  - Expected `available=false`, received `true`

**Detection:** Detected by T13

**Restored:** Yes — line 51 reverted to `if (roomBlocked) {`

---

## Summary Table

| Mutation | Failed Tests | Detected/Survived | Restored |
|----------|-------------|-------------------|----------|
| M1: duration `>` -> `>=` | T06, T10 | Detected | Yes |
| M2: overlap `<`/`>` -> `<=`/`>=` | T01, T08, T19 | Detected | Yes |
| M3: roomBlocked disabled | T13 | Detected | Yes |

All 3 mutations were detected by the existing test suite.

---

## Post-Restoration Verification

**Command:** `npx vitest run --reporter=verbose`
**Result:** 21 passed | 0 failed | exit 0

**Command:** `npm run build`
**Result:** Built successfully in 8.07s | exit 0

The original implementation is fully restored and verified.
