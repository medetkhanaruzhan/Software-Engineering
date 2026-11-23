# Assignment #05 — AI Reflection

**Student Name:** Medetkhan Aruzhan  
**Project:** Smart Campus Room Availability Checker  
**Course:** Software Engineering  
**Baseline Commit:** `b68b78f` (`assignment-05-baseline`)  
**Date:** November 23, 2026  

---

## Academic Reflection

During Assignment 05, I used AI assistance to systematically improve the Smart Campus Room Availability Checker. After establishing our Git baseline at commit b68b78f and tag assignment-05-baseline, AI helped me document repository governance in AGENTS.md. When refactoring the explanation module, the AI helped evaluate architectural patterns, leading to a type-safe Record lookup table that replaced duplicated switch statements without breaking existing behavior.

AI was particularly helpful during risk analysis and code remediation. We identified eight concrete engineering risks and created a formal risk register. For defect R-01, I used AI to locate and remove a stray character in App.tsx, which immediately restored our test suite from 67 passing and 12 failing tests to 79 passing tests. For risk R-02, AI helped me design and implement structured ReasonCode values in availability.ts. This decoupled our explanation logic from fragile English error strings and expanded our automated test suite to 85 passing tests while maintaining full TypeScript and ESLint compliance.

However, I discovered clear limitations in autonomous AI development. During our agent-readiness audit, the project received Level 2 because verification was initially broken and README.md was incomplete. I realized AI tools cannot replace human judgment: they require strict boundaries, such as the isolation gates and file restrictions I designed in Task 08. For Task 09, our release decision was a CONDITIONAL GO because mobile responsive layout remains unverified by automated tests. This assignment taught me that AI works best as a disciplined assistant, but human review and rigorous automated testing remain essential to guarantee software quality and repository safety.

---

**Reflection Word Count:** 256 words (excluding metadata and headers; required range: 200–300 words).
