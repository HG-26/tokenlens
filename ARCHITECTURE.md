# TokenLens — System Architecture

## 1. Project Overview

TokenLens is an LLM Cost Optimizer built for teams that use Large Language Models (LLMs) through API providers.

It helps teams understand their current LLM spending and identify opportunities to reduce costs through model selection, prompt caching, batch processing, and intelligent routing.

Users can enter workload details manually, import supported provider usage CSV files, or describe their workloads in plain English using AI-assisted intake. TokenLens then calculates current and optimized costs and presents optimization recommendations through an interactive dashboard.

The application also includes:

- **Usage CSV Import:** Imports supported provider usage CSV files and converts usage information into structured workloads.
- **Embeddable Cost Calculator:** Provides a standalone calculator that external websites can integrate through an iframe.
- **Public Launch Page:** Provides ready-to-share X/Twitter, LinkedIn, and blog announcement drafts.

The application does not require user registration for its core workload calculation workflow. Optional lead capture and report-sharing functionality are available where implemented.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js (App Router) | Frontend, server-side API routes, public pages and deployment |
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
| Browser File APIs | Reading uploaded CSV files |
| Clipboard API | Copying embed code and launch announcement drafts |
| iframe | Embedding the standalone calculator into external websites |

## 3. High-Level System Architecture

The application follows a full-stack architecture in which the Next.js application handles both the user interface and server-side API operations.

The main dashboard, standalone calculator, CSV import interface, and public launch page are part of the same Next.js application.

### System Diagram

```mermaid
flowchart TD
    U[User / Browser]

    subgraph Frontend["Next.js Frontend"]
        UI[Workload Builder]
        AIUI[Plain-English AI Intake]
        CSV[Usage CSV Import]
        DASH[Results Dashboard]
        REPORT[Public Report Page]
        EMBED[Embeddable Calculator]
        LAUNCH[Public Launch Page]
    end

    subgraph Backend["Next.js API Routes"]
        INTAKE[Intake API]
        LEAD[Lead API]
        SAVE[Report API]
        EMAIL[Report Email API]
        OG[Dynamic OG Image API]
        PRICE[Price Alerts API]
        CALC[Embed Calculate API]
    end

    subgraph Logic["Application Logic"]
        VALID[Zod Validation]
        CSVLOGIC[CSV Parsing and Mapping]
        COST[Cost Engine]
        OPT[Optimization Engine]
        ROUTE[Model Routing Engine]
        BUDGET[LLM Budget Manager]
    end

    subgraph Services["External Services"]
        OPENAI[OpenAI API]
        REDIS[Upstash Redis]
        DB[(Supabase PostgreSQL)]
        RESEND[Resend Email]
        VERCEL[Vercel Hosting]
    end

    U --> UI
    U --> AIUI
    U --> CSV
    U --> EMBED
    U --> LAUNCH

    CSV --> CSVLOGIC
    CSVLOGIC --> UI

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

    EMBED --> CALC
    CALC --> VALID
    CALC --> COST
    CALC --> OPT
    CALC --> EMBED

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
    PRICE --> DB

    U --> REPORT
    REPORT --> DB
    REPORT --> OG

    LAUNCH --> U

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

Users can add multiple workload lines. Form state is persisted locally where supported by the workload builder.

### Step 1A — Usage CSV Import

Users can upload supported provider usage CSV files through the CSV Import interface.

The import workflow:

1. Reads the uploaded CSV file.
2. Parses CSV rows and identifies available columns.
3. Uses provider and field aliases to recognize different CSV formats.
4. Maps available usage information into TokenLens workload properties.
5. Identifies supported models using the model catalog where possible.
6. Reports missing, unsupported, or inferred fields through import warnings.
7. Passes successfully parsed workloads to the workload builder.

Imported workloads can be reviewed and adjusted before cost calculation.

The parser uses a common workload structure so that supported provider formats can feed into the same cost calculation engine.

**Current limitation:** CSV import supports the formats and fields handled by the current parser. Unsupported formats or missing information may require manual correction.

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

### Step 5 — Embeddable Cost Calculator

TokenLens provides a standalone calculator through the `/embed` route.

The widget is designed to be integrated into external websites using an iframe.

The workflow:

1. The user opens the Embed Widget page.
2. The calculator collects provider and model selections.
3. The user enters monthly request volume and average input/output tokens per request.
4. The widget sends the inputs to `/api/embed/calculate`.
5. The API validates the request and calculates baseline and optimized costs.
6. The widget displays estimated current cost, optimized cost and savings.

The calculator supports:

- Light and dark themes.
- Provider and model selection.
- Monthly request volume.
- Average input and output tokens.
- Estimated current monthly cost.
- Estimated optimized monthly cost.
- Estimated monthly savings.
- TokenLens branding.

The embed page also provides a copyable iframe snippet for external integration.

The standalone widget reuses the application's deterministic pricing and optimization logic rather than maintaining a separate cost calculation implementation.

**Current limitation:** The embeddable calculator is a limited cost-estimation workflow. It does not expose the complete dashboard, CSV import, AI intake, or report-management features.

### Step 6 — Public Launch Page

The `/launch` route provides ready-to-share announcement drafts for:

- X/Twitter thread
- LinkedIn post
- Blog announcement

Each draft has a copy action so users can reuse the content on their respective platforms.

The page also provides a navigation path back to the main TokenLens application.

The Launch page is a public promotional page. It does not automatically publish content to social platforms.

### Step 7 — Lead Capture and Email

After viewing results, users can optionally submit their email address and company information.

The lead API validates the submitted data and stores it in Supabase.

The email API uses Resend to send a transactional email containing the report link.

### Step 8 — Public Shareable Report

When a user saves a report, the application stores its report data in Supabase and generates a unique public report URL.

The public report page retrieves the saved report using its ID.

Sensitive lead information, such as email and company details, is not included in the public report.

A dynamic Open Graph image is generated for link previews, including the report's savings figure. Twitter/X metadata is also provided.

### Step 9 — Price Alert Subscription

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

TokenLens uses Supabase PostgreSQL for persistent storage where the corresponding backend features are configured.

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
- `created_at`: Record creation timestamp

The three tables use Row Level Security (RLS) as configured in the database.

Server-side operations use the Supabase service-role key through a server-only admin client.

The service-role key must never be exposed to the browser. Public and authenticated users should not receive unauthorized direct access to protected data.

CSV import, the embeddable calculator, and the Launch page do not require separate persistent database tables in the current MVP workflow.

## 6. Security Architecture

Security controls are implemented at the API and infrastructure levels.

### Request Validation

- Zod schemas validate incoming API data where configured.
- API request bodies have a maximum size of 16 KB on protected endpoints.
- Invalid requests are rejected before processing.
- Email and other user-provided values are validated and safely handled.
- CSV parsing handles supported fields and reports unsupported or missing information.
- The embed calculation API validates calculator inputs before calculating results.

### Rate Limiting

Upstash Redis is used for distributed rate limiting where configured.

The relevant protected APIs apply request limits, including a limit of five requests per hour for configured endpoints.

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

### iframe Security

The `/embed` route has a frame-ancestors policy configured to permit iframe embedding.

For production deployments, this policy should be reviewed and restricted to trusted embedding domains where possible.

The embedding website must also permit the calculator to load through its own security and content policies.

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
| Request rate limit | Redis-backed limit of 5 requests/hour on configured protected endpoints | Prevents repeated API usage |
| Request timeout | 25 seconds | Prevents requests from waiting indefinitely |
| Automatic retries | `maxRetries: 0` | Avoids unexpected repeat API charges |
| Output token limit | Maximum 800 output tokens | Controls response size and cost |
| Daily budget | Maximum $5/day | Caps application-level LLM spending |
| Budget reservation | Estimated cost reserved before API call | Helps prevent concurrent requests from bypassing the budget |
| Structured validation | Zod validation of AI output | Rejects invalid or unexpected responses |

The application also supports manual workload entry, CSV import, and deterministic cost calculation. Therefore, users can continue using the core cost optimizer even when AI extraction is unavailable or the daily LLM budget is exhausted.

The embeddable calculator also uses deterministic calculations and does not require an additional LLM call.

## 8. Deployment Architecture

The application is designed to be deployed on Vercel.

- Next.js frontend and API routes are deployed together.
- Environment variables are configured through the hosting platform.
- Supabase provides persistent database storage where configured.
- Upstash Redis provides shared rate-limit and budget state where configured.
- Resend handles transactional email delivery where configured.

The production application can be connected to the GitHub repository. Changes pushed to the configured production branch can trigger a new Vercel deployment.

Automated checks such as TypeScript validation, tests and build verification are part of the development workflow.

## 9. Why These Technologies Were Chosen

### Next.js

Next.js was chosen because TokenLens requires both an interactive frontend and backend API functionality.

Its App Router supports:

- Workload and results pages.
- Server-side API routes.
- Dynamic public report pages.
- Standalone embed pages.
- Public launch content.
- Dynamic metadata and Open Graph image generation.

Using one framework reduces the complexity of maintaining separate frontend and backend deployments.

### TypeScript

TypeScript provides type safety across workload data, provider models, optimization logic and API responses.

This is particularly useful because the cost engine processes multiple workload lines and different optimization strategies. Strong types help identify incorrect data structures during development.

### Supabase PostgreSQL

Supabase was selected because the application requires persistent storage for leads, price alert subscriptions and shareable reports.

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

### iframe

The iframe approach allows the standalone cost calculator to be integrated into external websites without requiring those websites to install the complete TokenLens application.

It also keeps the calculator's interface and styling isolated from the host website.

## 10. Design Decisions and Trade-offs

### 1. Deterministic Cost Engine Instead of LLM-Based Cost Calculation

Cost calculations use deterministic formulas and pricing data instead of asking an LLM to estimate costs.

**Reason:** Cost estimates should be reproducible, testable and explainable.

**Trade-off:** Model quality tiers and some routing decisions require explicit assumptions and maintained rules.

### 2. Optional AI Intake Instead of Mandatory AI Input

Users can enter workloads manually or use AI-assisted extraction.

**Reason:** The application should remain usable even when the LLM API is unavailable or its budget is exhausted.

**Trade-off:** Manual entry requires more effort from users who do not use AI intake.

### 3. CSV Import with a Common Workload Structure

Different provider CSV formats are normalized into a common workload structure.

**Reason:** The same cost calculation engine can process manually entered and imported workloads.

**Trade-off:** Provider-specific fields and unsupported CSV formats may require manual correction.

### 4. Supabase Instead of a Custom Database Server

Supabase PostgreSQL provides managed persistence for reports, leads and price alert subscriptions.

**Reason:** It reduces infrastructure and database administration work.

**Trade-off:** The application depends on an external managed database service.

### 5. Redis Instead of In-Memory Rate Limiting

Upstash Redis maintains shared rate-limit and budget state.

**Reason:** Serverless deployments can run multiple independent instances, so in-memory state is insufficient.

**Trade-off:** Redis introduces an external infrastructure dependency.

### 6. Public Reports Without Mandatory Login

Users can generate and share reports without creating an account.

**Reason:** Reducing friction makes it easier for teams to try the product and share results.

**Trade-off:** Public report URLs must be treated as accessible to anyone who possesses the link. Sensitive lead information must remain excluded.

### 7. iframe-Based Embedding

The calculator is provided as a standalone page that external websites can load through an iframe.

**Reason:** External websites can use the calculator without integrating TokenLens application code into their own frontend.

**Trade-off:** The embedding website depends on iframe compatibility and security policies. The calculator also has a more limited feature set than the main dashboard.

### 8. Estimated Optimization Assumptions Instead of Guaranteed Savings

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
- CSV import failures and parsing errors.
- Embed calculator API response time and error rates.

Alerts should be configured for unusual LLM spending, API error spikes, database saturation and queue backlogs.

### 6. Load Testing and Reliability

Before supporting this traffic level:

- Load-test report creation and public report retrieval.
- Test concurrent requests against rate limiting and budget reservation.
- Verify database performance under expected traffic.
- Test background job retries and duplicate prevention.
- Test calculator API requests under concurrent usage.
- Establish backups and a recovery procedure.

These are planned scaling improvements, not claims that the current deployment already processes 10,000 reports per day.

## 12. Current Limitations

- Model pricing and quality-tier information must be maintained as providers update their offerings.
- Model quality tiers are based on documented rules and selected benchmark references; they are not guarantees of identical output quality for every workload.
- AI intake depends on the availability and configured budget of the OpenAI API.
- Public report URLs are shareable links and should not contain private lead information.
- Price alert subscriptions are stored, but automated price monitoring and notifications are not yet implemented.
- Routing and committed-capacity savings use assumptions and should not be interpreted as guaranteed provider discounts.
- CSV import supports the provider formats and fields handled by the current parser. Unsupported formats or missing fields may require manual correction.
- The embeddable calculator provides a limited cost-estimation workflow rather than the complete TokenLens dashboard.
- Production iframe embedding should use an appropriate frame-ancestors policy. The current permissive configuration should be reviewed before public deployment.
- Launch announcement drafts are copyable content; publishing to social platforms is a manual user action.
- The 10,000 reports/day architecture describes future scaling work and is not a claim about current production capacity.

---

**Architecture Summary:** TokenLens uses a Next.js and TypeScript full-stack application, deterministic cost optimization logic, CSV-based workload ingestion, an iframe-based embeddable calculator, and a public launch page. Optional AI extraction is powered by OpenAI. Supabase, Upstash Redis and Resend support persistent storage, shared security controls and transactional email where configured. The architecture prioritizes predictable calculations, bounded AI usage, reusable workload data, shareable results and a clear path for future scaling.