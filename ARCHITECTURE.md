# TokenLens — System Architecture

## 1. Project Overview

TokenLens is an LLM Cost Optimizer built for teams that use Large Language Models (LLMs) through API providers.

It helps teams understand their current LLM spending and identify opportunities to reduce costs through model selection, prompt caching, batch processing, and intelligent routing.

Users can enter workload details manually or describe their workloads in plain English using AI-assisted intake. TokenLens then calculates current and optimized costs and generates a shareable report.

The application does not require user registration. Users can access the results first and optionally submit their email to receive their report.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js (App Router) | Frontend, server-side API routes, public report pages and deployment |
| TypeScript | Type safety across frontend, backend and cost calculation logic |
| React | Interactive workload forms and results dashboard |
| Tailwind CSS | Responsive UI styling |
| Zod | Validation of API requests and AI-generated structured data |
| OpenAI API | Plain-English workload extraction |
| Supabase PostgreSQL | Persistent storage for leads, public reports and price alert subscriptions |
| Upstash Redis | Rate limiting and daily LLM budget management |
| Resend | Transactional report emails |
| Vitest | Automated unit and validation tests |
| Vercel | Application hosting and production deployment |

## 3. High-Level System Architecture

The application follows a full-stack architecture in which the Next.js application handles both the user interface and server-side API operations.

### System Diagram

```mermaid
flowchart TD
    U[User / Browser]

    subgraph Frontend["Next.js Frontend"]
        UI[Workload Builder]
        AIUI[Plain-English AI Intake]
        DASH[Results Dashboard]
        REPORT[Public Report Page]
    end

    subgraph Backend["Next.js API Routes"]
        INTAKE[Intake API]
        LEAD[Lead API]
        SAVE[Report API]
        EMAIL[Report Email API]
        OG[Dynamic OG Image API]
        PRICE[Price Alerts API]
    end

    subgraph Logic["Application Logic"]
        VALID[Zod Validation]
        COST[Cost Engine]
        OPT[Optimization Engine]
        ROUTE[Model Routing Engine]
        BUDGET[LLM Budget Manager]
    end

    subgraph Services["External Services"]
        OPENAI[OpenAI API]
        REDIS[Upstash Redis]
        DB[(Supabase PostgreSQL)]
        ALERTDB[(Price Alerts Table)]
        RESEND[Resend Email]
        VERCEL[Vercel Hosting]
    end

    U --> UI
    U --> AIUI
    UI --> DASH
    AIUI --> INTAKE

    INTAKE --> VALID
    INTAKE --> REDIS
    INTAKE --> BUDGET
    BUDGET --> OPENAI
    INTAKE --> AIUI

    DASH --> COST
    COST --> OPT
    OPT --> ROUTE
    OPT --> DASH

    DASH --> LEAD
    DASH --> SAVE
    DASH --> PRICE

    LEAD --> VALID
    LEAD --> DB

    SAVE --> VALID
    SAVE --> DB

    EMAIL --> VALID
    EMAIL --> REDIS
    EMAIL --> RESEND

    PRICE --> VALID
    PRICE --> REDIS
    PRICE --> ALERTDB

    U --> REPORT
    REPORT --> DB
    REPORT --> OG

    VERCEL -. hosts .-> Frontend
    VERCEL -. hosts .-> Backend
```

## 4. Data Flow: User Input to Final Report

### Step 1 — Workload Input

The user enters workload information through the Workload Builder.

Each workload can contain:

- Provider and model
- Requests per month
- Average input tokens per request
- Average output tokens per request
- Task type
- Quality requirement
- Repeated-prefix percentage
- Batch-eligible percentage

Users can add multiple workload lines. Form state is persisted locally so that entered information can survive a page reload.

### Step 2 — AI-Assisted Intake (Optional)

Users can alternatively describe their workloads in plain English.

The frontend sends the description to the Next.js Intake API.

The API:

1. Checks request size and rate limits.
2. Validates the request using Zod.
3. Reserves an estimated amount from the daily LLM budget.
4. Sends the request to the OpenAI API.
5. Validates the structured response.
6. Returns extracted workload fields for user review.

Inferred fields are identified so users can review or correct them before calculating costs.

If AI extraction fails, times out, or returns invalid data, users can continue using the manual workload form.

### Step 3 — Cost Calculation

After the user submits the workload, the application processes it through deterministic calculation modules.

The cost engine calculates current monthly spending using the model pricing catalog and published provider rates documented in `PRICING_SOURCES.md`.

The optimization process evaluates the following opportunities:

1. **Model downgrade:** Selects cheaper models that satisfy the workload's task-specific quality requirement.
2. **Prompt caching:** Estimates savings using applicable provider cache pricing and repeated-prefix percentages.
3. **Batch processing:** Applies eligible batch pricing to the batch-eligible portion of requests.
4. **Model routing:** Uses an assumed 70/30 traffic split for eligible workloads: 70% remains on the current model and 30% is routed to a cheaper model. This is a planning assumption, not a measured production traffic split.
5. **Committed capacity:** Applies an assumed flat 20% discount to the remaining optimized cost after the other optimization calculations.

The engine separates applicable traffic cohorts for caching and batch processing so that the same requests do not receive overlapping savings.

Missing provider pricing data does not generate artificial savings. Unsupported optimization opportunities contribute zero estimated savings.

The calculation engine does not make additional LLM calls to generate cost estimates. This keeps cost calculations predictable and reproducible.

### Step 4 — Optimization and Results

The optimization engine combines the applicable savings opportunities while avoiding overlapping savings calculations.

The results dashboard displays:

- Current monthly spend
- Optimized monthly spend
- Estimated monthly savings
- Estimated annual savings
- Per-workload cost breakdown
- Recommended model alternatives
- Savings contribution by optimization lever

Recommendations are based on the application's model catalog, pricing data, task type and quality-tier rules.

### Step 5 — Lead Capture and Email

After viewing results, users can optionally submit their email address and company information.

The lead API validates the submitted data and stores it in Supabase.

The email API uses Resend to send a transactional email containing the report link.

### Step 6 — Public Shareable Report

When a user saves a report, the application stores its report data in Supabase and generates a unique public report URL.

The public report page retrieves the saved report using its ID.

Sensitive lead information, such as email and company details, is not included in the public report.

A dynamic Open Graph image is generated for link previews, including the report's savings figure. Twitter/X metadata is also provided.

### Step 7 — Price Alert Subscription

Users with low potential savings can optionally subscribe to price alerts for selected provider models.

The frontend sends the email address and selected workloads to the Price Alerts API.

The API:

1. Validates the email and workload selections.
2. Checks request size and rate limits.
3. Normalizes the selected provider/model combinations.
4. Saves the subscription in the Supabase `price_alerts` table.
5. Prevents duplicate subscriptions for the same email and workload combination using a unique database constraint.

**Current limitation:** Subscription data is saved, but automated provider price monitoring and notification delivery are not yet active. The application communicates this limitation rather than promising active price notifications.

## 5. Database Architecture

TokenLens uses Supabase PostgreSQL for persistent storage.

### Leads Table

Stores information submitted through the lead capture form.

Important fields:

- `id`: Unique lead identifier
- `email`: User email address
- `company_name`: Optional company name
- `monthly_savings_usd`: Estimated monthly savings
- `annual_savings_usd`: Estimated annual savings
- `workload_snapshot`: JSONB snapshot of workload information
- `created_at`: Record creation timestamp

### Reports Table

Stores data required to generate public reports.

Important fields:

- `id`: Unique report identifier
- `report_data`: JSONB report information
- `created_at`: Record creation timestamp

### Price Alerts Table

Stores email subscriptions for users who want to track selected provider models.

Important fields:

- `id`: Unique subscription identifier
- `email`: Subscriber email address
- `workloads`: JSONB array containing selected provider and model combinations
- `workload_key`: Normalized key used to prevent duplicate subscriptions for the same email and model combination
- `created_at`: Subscription creation timestamp

Row Level Security (RLS) is enabled on all three tables. Server-side operations use the Supabase service-role key through a server-only admin client.

The service-role key is never exposed to the browser. Public and authenticated users do not receive direct table access to the protected data.

## 6. Security Architecture

Security controls are implemented at the API and infrastructure levels.

### Request Validation

- Zod schemas validate incoming API data.
- API request bodies have a maximum size of 16 KB.
- Invalid requests are rejected before processing.
- Email and other user-provided values are validated and safely handled.

### Rate Limiting

Upstash Redis is used for distributed rate limiting.

The relevant APIs apply request limits, including a limit of five requests per hour for the protected endpoints.

Redis-backed limiting helps prevent repeated requests from a single client.

### LLM Budget Protection

The Intake API uses a daily budget manager to protect the OpenAI API key.

- Maximum daily LLM budget: $5.
- Estimated request cost is reserved before the OpenAI call.
- Actual usage is settled against the reservation when usage information is available.
- Failed requests release their reservation where the request handling permits.
- Redis is used for shared budget tracking rather than relying on in-memory counters.

### IP Handling

The application uses the server-side client IP helper for rate limiting. It validates the `x-real-ip` value rather than blindly trusting arbitrary forwarded headers.

If a reliable client IP cannot be determined in production, protected operations fail safely.

### Secrets Management

API keys and credentials are stored in environment variables.

Examples include:

- `OPENAI_API_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `UPSTASH_REDIS_REST_TOKEN`
- `RESEND_API_KEY`

Private credentials are used only by server-side code and are not committed to the Git repository.

## 7. How LLM Cost and Latency Are Bounded

The OpenAI API is used only for optional plain-English workload extraction. Cost calculations and model recommendations are handled by deterministic application code.

The following controls limit LLM cost and latency:

| Control | Implementation | Purpose |
|---|---|---|
| Input size limit | Maximum 16 KB request body | Prevents excessively large requests |
| Request rate limit | Redis-backed limit of 5 requests/hour on protected endpoints | Prevents repeated API usage |
| Request timeout | 25 seconds | Prevents requests from waiting indefinitely |
| Automatic retries | `maxRetries: 0` | Avoids unexpected repeat API charges |
| Output token limit | Maximum 800 output tokens | Controls response size and cost |
| Daily budget | Maximum $5/day | Caps application-level LLM spending |
| Budget reservation | Estimated cost reserved before API call | Prevents concurrent requests from bypassing the budget |
| Structured validation | Zod validation of AI output | Rejects invalid or unexpected responses |

The application also supports manual workload entry. Therefore, users can continue using the cost optimizer even when AI extraction is unavailable or the daily LLM budget is exhausted.

## 8. Deployment Architecture

The application is deployed on Vercel.

- Next.js frontend and API routes are deployed together.
- Environment variables are configured through Vercel.
- Supabase provides persistent database storage.
- Upstash Redis provides shared rate-limit and budget state.
- Resend handles transactional email delivery.

The production application is connected to the GitHub repository. Changes pushed to the configured production branch can trigger a new Vercel deployment.

Automated checks such as TypeScript validation, tests and build verification are part of the development workflow.

## 9. Why These Technologies Were Chosen

### Next.js

Next.js was chosen because TokenLens requires both an interactive frontend and backend API functionality.

Its App Router supports:

- Workload and results pages.
- Server-side API routes.
- Dynamic public report pages.
- Dynamic metadata and Open Graph image generation.

Using one framework reduces the complexity of maintaining separate frontend and backend deployments.

### TypeScript

TypeScript provides type safety across workload data, provider models, optimization logic and API responses.

This is particularly useful because the cost engine processes multiple workload lines and different optimization strategies. Strong types help identify incorrect data structures during development.

### Supabase PostgreSQL

Supabase was selected because the application needs persistent storage for leads, price alert subscriptions and shareable reports.

PostgreSQL provides relational data storage, while JSONB supports flexible workload and report snapshots without requiring a large number of separate tables.

Supabase also provides managed database hosting and Row Level Security.

### Upstash Redis

Redis was selected because rate limiting and daily LLM budget tracking must work across multiple serverless instances.

In-memory counters would not reliably share state between separate Vercel instances.

Redis supports shared request limits and atomic budget operations, helping protect the application from excessive API usage.

### Resend

Resend provides a transactional email service for delivering report links after lead submission.

### Vitest

Vitest is used to test deterministic calculation logic and validation behaviour. It allows cost calculations and important edge cases to be checked without making real LLM API calls.

## 10. Design Decisions and Trade-offs

### 1. Deterministic Cost Engine Instead of LLM-Based Cost Calculation

Cost calculations use deterministic formulas and pricing data instead of asking an LLM to estimate costs.

**Reason:** Cost estimates should be reproducible, testable and explainable.

**Trade-off:** Model quality tiers and some routing decisions require explicit assumptions and maintained rules.

### 2. Optional AI Intake Instead of Mandatory AI Input

Users can enter workloads manually or use AI-assisted extraction.

**Reason:** The application should remain usable even when the LLM API is unavailable or its budget is exhausted.

**Trade-off:** Manual entry requires more effort from users who do not use AI intake.

### 3. Supabase Instead of a Custom Database Server

Supabase PostgreSQL provides managed persistence for reports, leads and price alert subscriptions.

**Reason:** It reduces infrastructure and database administration work.

**Trade-off:** The application depends on an external managed database service.

### 4. Redis Instead of In-Memory Rate Limiting

Upstash Redis maintains shared rate-limit and budget state.

**Reason:** Serverless deployments can run multiple independent instances, so in-memory state is insufficient.

**Trade-off:** Redis introduces an external infrastructure dependency.

### 5. Public Reports Without Mandatory Login

Users can generate and share reports without creating an account.

**Reason:** Reducing friction makes it easier for teams to try the product and share results.

**Trade-off:** Public report URLs must be treated as accessible to anyone who possesses the link. Sensitive lead information must remain excluded.

### 6. Estimated Optimization Assumptions Instead of Guaranteed Savings

Some optimization opportunities use explicit assumptions, such as the 70/30 routing split and flat 20% committed-capacity discount.

**Reason:** These assumptions allow users to estimate potential savings even when their actual provider contracts or traffic distribution are unknown.

**Trade-off:** Actual savings can differ depending on provider eligibility, negotiated pricing, workload behaviour and real traffic distribution. The application presents these as estimates rather than guaranteed discounts.

## 11. Scaling Plan: Supporting 10,000 Reports Per Day

The current application is designed as a small full-stack application. Supporting 10,000 reports per day would require additional infrastructure and operational improvements.

The following changes are planned for that scale.

### 1. Database Indexing and Query Optimization

- Add indexes on frequently queried report IDs and creation timestamps.
- Use selective queries instead of fetching unnecessary report data.
- Review query performance and use database query plans to identify slow operations.
- Use connection pooling to manage database connections efficiently.
- Consider partitioning large report tables by creation date if data volume requires it.

### 2. Caching

- Cache frequently requested public report data where appropriate.
- Use short-lived caching for public report reads.
- Cache static model catalog and pricing data to avoid unnecessary repeated processing.
- Invalidate or expire cached report data when report contents change.

Private lead information must not be placed in publicly accessible caches.

### 3. Background Email Jobs

Email delivery should not block report creation or the user's response.

At higher traffic:

- Introduce a durable background job queue.
- Add email jobs after successful lead and report persistence.
- Process jobs through separate workers.
- Implement retry policies and failure handling.
- Use idempotency keys to prevent duplicate emails.

This would separate report generation from slower external email delivery.

### 4. Horizontal Scaling

- Keep Next.js API handlers stateless wherever possible.
- Scale application instances horizontally through the hosting platform.
- Keep shared state in Redis and persistent data in PostgreSQL.
- Separate background workers from the web application.
- Introduce a dedicated worker service if background processing becomes substantial.

### 5. Monitoring and Observability

At this scale, monitoring should cover:

- API response time and error rates.
- Database query latency and connection usage.
- Redis availability and rate-limit failures.
- OpenAI request latency and daily spending.
- Email delivery success and failure rates.
- Report creation volume and failed jobs.

Alerts should be configured for unusual LLM spending, API error spikes, database saturation and queue backlogs.

### 6. Load Testing and Reliability

Before supporting this traffic level:

- Load-test report creation and public report retrieval.
- Test concurrent requests against rate limiting and budget reservation.
- Verify database performance under expected traffic.
- Test background job retries and duplicate prevention.
- Establish backups and a recovery procedure.

These are planned scaling improvements, not claims that the current deployment already processes 10,000 reports per day.

## 12. Current Limitations

- Model pricing and quality-tier information must be maintained as providers update their offerings.
- Model quality tiers are based on documented rules and selected benchmark references; they are not guarantees of identical output quality for every workload.
- AI intake depends on the availability and configured budget of the OpenAI API.
- Public report URLs are shareable links and should not contain private lead information.
- Price alert subscriptions are stored, but automated price monitoring and notifications are not yet implemented.
- Routing and committed-capacity savings use assumptions and should not be interpreted as guaranteed provider discounts.
- The 10,000 reports/day architecture describes future scaling work and is not a claim about current production capacity.

---

**Architecture Summary:** TokenLens uses a Next.js and TypeScript full-stack application, deterministic cost optimization logic, Supabase for persistent data, Upstash Redis for shared security controls, OpenAI for optional workload extraction, and Resend for report emails. The architecture prioritizes predictable calculations, bounded AI usage, shareable reports and a clear path for future scaling.