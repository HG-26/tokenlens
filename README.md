# TokenLens — LLM Cost Optimizer

## About

TokenLens is an LLM cost optimization platform that helps developers and engineering teams understand AI API spending, analyze workloads, compare model costs, and identify potential savings. It combines AI-powered workload intake, usage CSV imports, model optimization recommendations, and an embeddable cost calculator in one platform.

## Live Demo

**Deployed URL:** https://tokenlens-rsem-gl7j0ay3s-hg-26.vercel.app/

**Demo Video:** https://drive.google.com/file/d/1MW-sqwa7c7u0p7suZIesGujsylTXP5x0/view?usp=sharing

## Screenshots

Add at least three screenshots of the working application.

| Feature | Screenshot |
|---|---|
| Main Dashboard | `public/screenshots/dashboard.png` |
| Workload Analysis / Results | `public/screenshots/results.png` |
| Embeddable Calculator | `public/screenshots/workload.png` |


## Features

### 1. AI Workload Intake
- Describe your AI application and its workload in natural language.
- Convert workload descriptions into structured workload inputs.

### 2. Manual Workload Builder
- Add and configure LLM workloads manually.
- Select providers, models, request volumes, and token usage.
- Configure workload characteristics and optimization preferences.

### 3. Cost Analysis Dashboard
- Estimate current monthly LLM API costs.
- Compare baseline costs with optimized costs.
- View estimated monthly and annual savings.
- Explore cost breakdowns and optimization recommendations.

### 4. Usage CSV Import
- Import LLM usage data from supported provider CSV files.
- Supports OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq, and Together.
- Automatically detect workload fields and map usage information.
- Review imported workloads before calculating optimization results.

### 5. Model Optimization
- Compare model pricing and potential alternatives.
- Explore model routing, prompt caching, and batch processing opportunities.
- Calculate potential savings using the optimization engine.

### 6. Embeddable Cost Calculator
- Access the standalone calculator at `/embed`.
- Configure provider, model, monthly requests, and token usage.
- Calculate estimated current cost, optimized cost, and savings.
- Supports light and dark themes.
- Generate and copy iframe embed code.
- Add the calculator to external websites using an iframe.

### 7. Launch Page
- Access the public launch page at `/launch`.
- View ready-to-use X/Twitter thread, LinkedIn announcement, and blog post.
- Copy individual launch drafts.

## Tech Stack

- **Framework:** Next.js 16
- **Language:** TypeScript
- **UI:** React, Tailwind CSS
- **Validation:** Zod
- **Testing:** Vitest
- **Development:** Node.js, npm
- **Deployment:** Vercel

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   └── embed/
│   │       └── calculate/
│   │           └── route.ts
│   ├── embed/
│   │   └── page.tsx
│   ├── launch/
│   │   └── page.tsx
│   └── page.tsx
├── components/
│   ├── embed/
│   │   └── EmbedWidget.tsx
│   ├── results/
│   └── workload/
├── lib/
│   └── pricing/
│       ├── model-catalog.ts
│       ├── combined-optimizer.ts
│       ├── optimization-engine.ts
│       └── routing-engine.ts
├── schemas/
│   └── workload.ts
└── types/
    └── workload.ts

public/
├── embed-test.html
└── screenshots/
```

*Note: This structure highlights the main project files; additional components, tests, and utilities may exist.*

## Quick Start

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/HG-26/tokenlens.git
cd tokenlens
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

```env
OPENAI_API_KEY=your_openai_api_key
```

The OpenAI API key is needed for AI-powered workload intake. Do not commit `.env.local` or expose API keys in client-side code.

If you are only testing features that do not require AI intake, the key may not be needed.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If port 3000 is occupied, check the terminal for the alternative port selected by Next.js.

### 5. Run tests

```bash
npm test
```

### 6. Create a production build

```bash
npm run build
```

### 7. Run the production server

```bash
npm start
```

## API Endpoint

### POST `/api/embed/calculate`

Calculates estimated current and optimized monthly costs for an embedded calculator workload.

**Example request:**

```json
{
  "provider": "OpenAI",
  "model": "gpt-6-astra",
  "requestsPerMonth": 100000,
  "inputTokensPerRequest": 1000,
  "outputTokensPerRequest": 500
}
```

**Example response:**

```json
{
  "baselineMonthlyCostUsd": 100,
  "optimizedMonthlyCostUsd": 70,
  "totalMonthlySavingsUsd": 30
}
```

*The response values above are illustrative, not guaranteed calculation results.*

## Embedding the Calculator

You can embed the TokenLens calculator into another website using an iframe.

```html
<iframe
  src="https://YOUR_DEPLOYED_DOMAIN/embed?widget=true"
  width="100%"
  height="750"
  style="border:0; border-radius:12px;"
  title="TokenLens Cost Calculator"
  loading="lazy"
></iframe>
```

Replace `https://tokenlens-rsem-gl7j0ay3s-hg-26.vercel.app/` with your deployed TokenLens domain.

## Deployment

TokenLens can be deployed using Vercel.

1. Push the project to GitHub.
2. Import the GitHub repository into Vercel.
3. Configure the required environment variables in Vercel Project Settings.
4. Deploy the application.
5. Test the homepage, AI workload intake, API endpoint, embedded calculator, and launch page.
6. Add the final deployed URL to this README.

## Decisions & Trade-offs

### 1. Deterministic Optimization Engine Instead of AI-Generated Cost Calculations
**Decision:** Use a deterministic calculation engine for pricing and savings.

**Why:** Cost calculations should be predictable, testable, and reproducible. AI is used for workload intake, while actual cost calculations remain rule-based.

### 2. Centralized Model Pricing Catalog
**Decision:** Maintain model pricing in a centralized catalog rather than hardcoding prices in UI components.

**Why:** This makes pricing updates easier and keeps calculations consistent across workload analysis and the embedded calculator.

### 3. CSV Import With Field Inference
**Decision:** Support multiple provider CSV formats using aliases and field inference.

**Why:** Provider exports differ in column names and structures. A flexible parser improves usability without requiring users to manually map every field.

### 4. Iframe-Based Embeddable Calculator
**Decision:** Build the calculator as a standalone page that can be embedded through an iframe.

**Why:** An iframe makes integration easier for external websites and keeps the calculator's UI and implementation separate from the host website.

### 5. MVP Scope Over Automated Price Monitoring
**Decision:** Prioritize workload analysis, CSV imports, optimization, and the embeddable calculator instead of implementing automated price-change monitoring.

**Why:** The core user journey delivers more immediate value. Automated monitoring would require additional infrastructure and ongoing background processes, so it was left outside the current MVP scope.

## Performance Testing

Use Chrome Lighthouse to evaluate:

- Performance
- Accessibility
- Best Practices
- SEO

Also review Core Web Vitals:

- LCP
- INP
- CLS

Run Lighthouse against the production deployment for a more realistic performance assessment.

## Project Goal

TokenLens aims to make LLM API cost analysis more accessible by combining workload management, pricing comparisons, optimization recommendations, CSV imports, and an embeddable calculator in one platform.
