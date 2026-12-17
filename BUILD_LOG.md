# BUILD_LOG.md

## Day 1 — 2026-12-11

**Hours worked:** 6+ hours

**Shipped today:**
- Initialized the TokenLens Next.js application.
- Set up the initial project structure using TypeScript and Tailwind CSS.
- Built a persistent multi-workload input form.
- Added support for adding and removing workloads.
- Implemented typed workload models and Zod validation.
- Added localStorage persistence for workload data.
- Started implementing AI-powered workload intake.

**Learned:**
- Next.js App Router fundamentals.
- Managing application state and validating structured data with Zod.

**Stuck on:**
- Structuring workload data to support multiple AI providers and task types.

**Tomorrow:**
- Build the LLM cost optimization engine and dashboard.

---

## Day 2 — 2026-12-12

**Hours worked:** 9+ hours

**Shipped today:**
- Built the initial LLM cost optimization dashboard.
- Created the centralized `model-catalog.ts`.
- Added model pricing information for supported providers.
- Implemented initial cost calculation and workload analysis functionality.
- Started connecting workload inputs with dashboard results.

**Learned:**
- Designing a centralized model pricing catalog.
- Calculating estimated LLM API costs using token usage and request volume.

**Stuck on:**
- Keeping pricing data consistent across different providers and model tiers.

**Tomorrow:**
- Expand model support and improve optimization results.

---

## Day 3 — 2026-12-13

**Hours worked:** 9+ hours

**Shipped today:**
- Added Groq model support.
- Improved workload results and model comparisons.
- Strengthened API request validation and security.
- Implemented API rate-limiting protections.
- Improved handling of invalid and oversized API requests.

**Learned:**
- API security and server-side request validation.
- Managing provider-specific model information.

**Stuck on:**
- Handling different pricing structures and ensuring reliable API behavior.

**Tomorrow:**
- Complete the optimization dashboard and improve price alert functionality.

---

## Day 4 — 2026-12-14

**Hours worked:** 8+ hours

**Shipped today:**
- Completed major parts of the optimization dashboard.
- Improved cost comparison and savings presentation.
- Added optimization opportunities for model routing, prompt caching and batching.
- Implemented price alert functionality for capturing low-savings interest.
- Improved the overall dashboard experience.

**Learned:**
- Separating optimization strategies to avoid double-counting estimated savings.
- Presenting cost analysis in a more understandable format.

**Stuck on:**
- Making optimization assumptions clear and avoiding unsupported savings claims.

**Tomorrow:**
- Improve project documentation and explain pricing assumptions.

---

## Day 5 — 2026-12-15

**Hours worked:** 7+ hours

**Shipped today:**
- Created `PRICING_SOURCES.md` to document model pricing sources.
- Created `MODEL_TIERS.md` to explain model tier classifications.
- Created `PROMPTS.md` to document AI prompt design.
- Improved documentation around model selection and pricing assumptions.
- Reviewed project architecture and implementation decisions.

**Learned:**
- Documenting pricing sources and assumptions.
- Explaining AI workload extraction and model tier decisions clearly.

**Stuck on:**
- Keeping documentation consistent with the actual model catalog and implementation.

**Tomorrow:**
- Work on additional product features, documentation and project polish.

---

## Day 6 — 2026-12-16

**Hours worked:** 7+ hours

**Shipped today:**
- Improved CSV usage import functionality for supported LLM providers.
- Worked on the price alert feature for low-savings interest capture.
- Built an MVP embeddable TokenLens calculator.
- Added light and dark themes and branding to the embeddable widget.
- Added iframe embed code generation and copy functionality.
- Created a launch page with X, LinkedIn and blog announcement drafts.
- Updated README and project documentation.
- Created GTM, unit economics, landing page copy and metrics documentation.

**Learned:**
- Building reusable embeddable widgets.
- Thinking about product distribution, customer acquisition and business economics.
- Documenting product metrics and go-to-market assumptions.

**Stuck on:**
- Making sure documentation reflects implemented functionality and clearly distinguishes assumptions from verified results.

**Tomorrow:**
- Complete remaining assignment documentation, run quality checks and verify deployment performance.

---

## Day 7 — 2026-12-17

**Hours worked:** 4+ hours

**Shipped today:**
- Created `CUSTOMER_CONVERSATIONS.md` structure for documenting three real customer discovery conversations.
- Worked on final project fixes and code cleanup.
- Fixed ESLint issues related to state updates inside React effects.
- Fixed unused parameter warnings in the combined optimization engine.
- Fixed TypeScript type-checking issues in the root layout.
- Created and configured the GitHub Actions CI workflow to run lint, type-check and tests on pushes to `main`.
- Verified that all three CI checks passed successfully.
- Ran a mobile Lighthouse audit on the deployed TokenLens URL.
- Achieved Lighthouse scores of 93 Performance, 91 Accessibility and 96 Best Practices.
- Planned and added Lighthouse screenshot documentation for submission.

**Learned:**
- Automating code quality checks with GitHub Actions.
- Understanding Lighthouse mobile audits and performance metrics.
- Distinguishing Lighthouse lab scores from real-user Core Web Vitals data.

**Stuck on:**
- Collecting genuine customer interview feedback and documenting actual conversations.

**Tomorrow:**
- Continue final assignment review, verify documentation and collect real customer discovery feedback.