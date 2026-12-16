# TokenLens — LLM Cost Optimizer

TokenLens is an LLM cost optimization platform that helps developers understand their AI API spending, analyze workloads, compare model costs, and identify potential savings.

It provides workload analysis, CSV usage imports, model optimization recommendations, and an embeddable cost calculator.

## Features

### 1. AI Workload Intake
- Describe your AI application and its workload.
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
│
├── components/
│   ├── embed/
│   │   └── EmbedWidget.tsx
│   ├── results/
│   └── workload/
│
├── lib/
│   └── pricing/
│       ├── model-catalog.ts
│       ├── combined-optimizer.ts
│       ├── optimization-engine.ts
│       └── routing-engine.ts
│
├── schemas/
│   └── workload.ts
│
└── types/
    └── workload.ts

public/
└── embed-test.html
```

*Note: This structure highlights the main project files; additional components, tests, and utilities may exist.*

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd tokenlens
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

If port 3000 is already occupied, Next.js may start on another available port. Check the terminal output.

## API Endpoint

### POST `/api/embed/calculate`

Calculates the estimated current and optimized monthly costs for an embedded calculator workload.

Example request:

```json
{
  "provider": "OpenAI",
  "model": "gpt-6-astra",
  "requestsPerMonth": 100000,
  "inputTokensPerRequest": 1000,
  "outputTokensPerRequest": 500
}
```

Example response:

```json
{
  "baselineMonthlyCostUsd": 100,
  "optimizedMonthlyCostUsd": 70,
  "totalMonthlySavingsUsd": 30
}
```

*The response values above are illustrative, not guaranteed calculation results.*

## Running Tests

Run the test suite:

```bash
npm test
```

Run a production build:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

## Embedding the Calculator

You can embed the TokenLens calculator into another website using an iframe.

Example:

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

Replace `YOUR_DEPLOYED_DOMAIN` with your deployed TokenLens domain.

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

## Deployment

TokenLens can be deployed using Vercel.

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure environment variables if required.
4. Deploy the application.
5. Test the homepage, API endpoint, embedded calculator, and launch page using the deployed URL.

## Project Goal

TokenLens aims to make LLM API cost analysis more accessible by combining workload management, pricing comparisons, optimization recommendations, CSV imports, and an embeddable calculator in one platform.