# RETRO.md

## 1. The hardest bug you hit, and how you found it: what you suspected, what you tried, what worked.

One of the hardest technical challenges I faced while building TokenLens was preventing double-counting between prompt caching and batch processing savings.

Both optimizations reduce LLM API costs, but they apply to different portions of workload traffic. Initially, I had to carefully reason about how these two strategies should interact. If caching and batch discounts were applied independently to the same tokens, the optimizer could report savings that were higher than the actual achievable savings.

I investigated the calculation flow in the optimization engine and separated workload traffic into two cohorts. Batch-eligible traffic receives batch pricing, while caching is applied only to the remaining online traffic. This ensures that the same input tokens are not counted in both optimization strategies.

I also made the engine handle missing provider pricing conservatively. If cached or batch pricing is unavailable, it does not invent savings.

To make this behavior more reliable, I added an automated test that checks whether combined caching and batch savings remain consistent with the difference between baseline and optimized costs.

This experience taught me that optimization engines need more than correct individual formulas. They also need clear assumptions about how different optimizations interact. Preventing overlapping savings was important for making TokenLens results more realistic and trustworthy.

## 2. Which decision did you reverse, and why?

One important architectural decision I made during TokenLens development was to keep cost calculation and optimization logic separate from the dashboard UI.

Initially, while planning the application, it was tempting to handle calculations directly inside React components because that would make it quicker to connect user inputs with displayed results. However, as the project grew to support multiple providers, multiple workloads, prompt caching, batch processing, model routing, and committed capacity discounts, keeping all the logic together would make the dashboard difficult to maintain.

I moved the calculation responsibilities into separate modules, including the cost engine, optimization engine, routing engine, and combined optimizer. The dashboard now focuses on collecting workload information and presenting the results, while the pricing modules handle calculations independently.

This separation also made automated testing easier. I could test individual calculation functions without rendering the entire dashboard or interacting with the UI.

The decision helped improve code organization, maintainability, and the ability to extend the optimizer with additional pricing strategies.

The main lesson was that a shortcut that seems faster at the beginning can create unnecessary complexity later. Separating business logic from presentation made the application easier to develop and verify.

## 3. How did your AI prompt evolve? What input broke the early version, and how did you fix it?

The AI intake feature in TokenLens allows users to describe their LLM workloads in plain English instead of manually filling out every field. Developing a reliable extraction prompt required more than simply asking an LLM to convert text into structured data.

One important challenge was handling incomplete workload descriptions. For example, a user might say, "We use GPT-6 for customer support, around 10,000 requests per month." This provides useful information, but does not specify average input tokens, output tokens, repeated prompt percentage, or batch eligibility.

An early extraction approach could produce incomplete or assumed values without clearly communicating which information was missing. This would make the optimization results potentially misleading.

I improved the prompt by introducing two explicit fields: `inferredFields` and `missingFields`. The AI must identify which values it inferred and which values the user still needs to provide. Unknown values are represented as null instead of being silently invented.

I also added strict JSON output formatting, allowed provider and task-type values, and Zod schema validation. The interface highlights inferred and missing fields so users can review and correct the extracted information before proceeding.

This taught me that a useful AI feature should not only extract information but also communicate uncertainty. Making assumptions visible gives users more control and makes AI-assisted workflows more trustworthy.

## 4.How you used AI coding tools: which ones, for what, what you didn't trust them with, and one time they were wrong and you caught it.

I used AI coding tools throughout TokenLens development to accelerate implementation, understand unfamiliar concepts, debug errors, and improve code structure. I primarily used AI assistance for generating initial code, reviewing calculation logic, creating TypeScript interfaces, writing validation schemas, and developing automated tests.

However, I learned that AI-generated code should not be accepted without understanding its behavior.

One important example was the cost optimization engine. While implementing prompt caching and batch processing, I had to carefully review how the two savings mechanisms interacted. Applying both independently to the same workload traffic could result in double-counted savings and misleading optimization results.

Rather than relying only on the generated implementation, I examined the calculation flow and ensured that batch traffic and online traffic were treated as separate cohorts. I also added a test to verify that the combined savings matched the actual reduction between baseline and optimized costs.

I used AI assistance to speed up development, but I remained responsible for validating the business logic, checking assumptions, running tests, and deciding which suggestions were appropriate.

My biggest takeaway was that AI coding tools are most useful as development assistants, not replacements for engineering judgment. Understanding and verifying the generated code is essential, especially when the application produces financial estimates.

## 5. Rate yourself from 1–10 on discipline, code quality, design, problem-solving, and product thinking.

Discipline — 8/10: I maintained consistent development progress and generally spent more than four hours daily working on TokenLens. I divided the application into smaller tasks and tracked progress through Git commits. I still see room for improvement in planning and time management.

Code Quality — 7/10: I focused on TypeScript, reusable modules, input validation, security controls, and automated tests. Separating pricing logic from UI components improved maintainability. However, I recognize that more integration testing, code reviews, and refactoring would improve the overall quality.

Design — 7/10: I aimed to make the dashboard understandable and useful, particularly when presenting cost comparisons, optimization recommendations, and savings breakdowns. There is still room to improve visual consistency, accessibility, and the overall user experience.

Problem-Solving — 8/10: I worked through challenging issues such as multi-workload calculations, provider-specific pricing limitations, API security, and preventing double-counting between optimization strategies. I also used automated tests to verify important calculation behavior.

Product Thinking — 8/10: I focused on solving a real problem faced by teams using LLM APIs: understanding and reducing their API spending. I built features around this goal, including AI-assisted workload intake, CSV usage import, cost optimization recommendations, and an embeddable cost calculator. I also created a public launch page with ready-to-use X, LinkedIn, and blog announcements to make the product easier to introduce to the developer community. I prioritized practical features that improve the user experience and make TokenLens more useful beyond the core dashboard.
Overall, building TokenLens helped me improve both my engineering skills and my understanding of how technical decisions affect a real product. These ratings also reflect areas where I want to continue improving.