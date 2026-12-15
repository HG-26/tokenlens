# TESTS.md

## 1. Overview

TokenLens uses **Vitest** for automated unit testing. The test suite verifies cost calculations, optimization logic, model routing, combined optimization, committed capacity discounts, budget calculations, and AI intake output validation.

Run all tests using:

```bash
npm test
```

Run tests in watch mode using:

```bash
npm run test:watch
```

## 2. Test Files and Coverage

| Test File | What It Covers |
|---|---|
| `src/lib/pricing/cost-engine.test.ts` | Baseline workload cost calculations and pricing validation |
| `src/lib/pricing/optimization-engine.test.ts` | Prompt caching, batch pricing, missing pricing handling, percentage validation, and prevention of double-counting |
| `src/lib/pricing/routing-engine.test.ts` | Model routing recommendations and quality requirement constraints |
| `src/lib/pricing/combined-optimizer.test.ts` | Combined optimization, annual savings, routing restrictions, and committed capacity discount |
| `src/lib/security/budget-core.test.ts` | LLM budget calculations and budget limit handling |
| `src/schemas/ai-intake.test.ts` | AI-extracted workload validation, invalid enum rejection, percentage validation, and workload count limits |

## 3. Important Test Scenarios

### Cost Engine
- Verifies baseline monthly cost calculations.
- Checks calculations using model input and output prices.
- Validates cost results for supported workloads.

### Optimization Engine
- Verifies prompt caching savings.
- Verifies batch pricing savings when pricing is available.
- Ensures missing cache or batch pricing does not create artificial savings.
- Ensures caching applies only to online traffic and batch pricing applies to a separate traffic cohort.
- Checks that combined caching and batch savings do not double-count the same traffic.
- Rejects percentages outside the valid 0–100 range.

### Routing and Combined Optimization
- Checks that frontier workloads are not downgraded.
- Checks routing restrictions for code generation.
- Verifies monthly and annual savings consistency.
- Verifies committed capacity is disabled by default.
- Checks the assumed 20% committed capacity discount when enabled.

### AI Output Validation
- Accepts valid extracted workload data.
- Rejects unsupported provider and task type values.
- Rejects percentages outside the allowed range.
- Rejects responses containing more than 10 workloads.

### Budget Security
- Tests daily LLM budget calculations and budget limit handling.

## 4. Test Results

**Latest local test run:**

- Test files passed: 6
- Total tests passed: 43
- Failed test files: 0
- Failed tests: 0

All 43 automated tests passed using `npm test`.

## 5. Limitations

- These are primarily unit tests; they do not represent complete end-to-end browser testing.
- External provider pricing accuracy depends on the maintained model catalog and official pricing sources.
- Live integrations with OpenAI, Supabase, Redis, and Resend are not fully covered by these unit tests.
- Passing unit tests does not guarantee production performance or availability.
