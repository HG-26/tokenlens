# USER_INTERVIEWS.md

# TokenLens — User Interviews

## 1. Purpose

The purpose of these interviews was to understand how developers and engineering professionals manage LLM API costs, evaluate model pricing, and identify optimization opportunities.

Three professionals with experience in DevOps, software engineering, and AI development were interviewed to validate the problem TokenLens aims to solve.

These interviews were qualitative and focused on understanding existing workflows rather than collecting statistically representative market data.

---

## 2. Interview Participants

| Participant | Role | Company | Access to Organization-Level Spending |
|---|---|---|---|
| Shobhit Goel | DevOps Engineer | Mismo Systems | No exact spending figures |
| Pratyush Bindal | Member of Technical Staff 1 | Nutanix | No exact spending figures |
| Pushkar Jain | AI Generalist | Northcorp Software | Limited to personal account usage |

---

## 3. Interview Findings

### Interview 1 — Shobhit Goel

**Role:** DevOps Engineer  
**Company:** Mismo Systems

**Current workflow:**

Shobhit generally checks LLM API costs through provider billing sections. However, he does not regularly investigate pricing or optimization opportunities in depth because the information can be complex and requires additional research.

**Main pain point:**

Cost optimization is often overlooked when performance is the primary priority. Comparing providers and researching cheaper alternatives requires additional effort.

**Reaction to TokenLens:**

After seeing his CSV file analyzed and potential savings presented, he became more interested in exploring cheaper alternatives that could deliver similar results.

**Key takeaway:**

Developers may be willing to optimize costs but need a straightforward way to identify opportunities without spending significant time researching providers.

### Interview 2 — Pratyush Bindal

**Role:** Member of Technical Staff 1  
**Company:** Nutanix

**Current workflow:**

Pratyush researches model pricing using AI websites and online resources, comparing prices against the quality of model outputs before selecting a suitable model.

**Main pain point:**

Pricing information and model comparisons are spread across multiple sources. There is no convenient consolidated view for evaluating costs across providers.

**Reaction to TokenLens:**

He found the cost insights useful and highlighted how workload-based analysis could help teams separate tasks according to quality requirements and cost considerations.

**Key takeaway:**

A centralized platform for comparing providers, understanding workload costs, and identifying savings could be particularly valuable for startups and engineering teams.

### Interview 3 — Pushkar Jain

**Role:** AI Generalist  
**Company:** Northcorp Software

**Current workflow:**

Pushkar subscribes to API plans and switches between models depending on the task. He generally prioritizes task requirements over cost and primarily sees usage from his own account.

**Main pain point:**

He has limited visibility into overall organizational spending because he does not have access to the company's complete API billing information.

**Reaction to TokenLens:**

He saw potential in recommending TokenLens to senior team members to help them understand organizational API costs and optimization opportunities.

**Key takeaway:**

Even technically experienced AI professionals may lack the financial visibility needed to make organization-wide cost optimization decisions.

---

## 4. Common Patterns Identified

Across the three interviews, the following patterns emerged:

| Finding | Evidence from Interviews | Product Implication |
|---|---|---|
| Limited spending visibility | Participants lacked access to complete organizational spending data. | Support accessible workload-based cost analysis. |
| Manual pricing research | Participants used billing pages, AI tools, and online resources. | Consolidate pricing and comparison information. |
| Optimization is overlooked | Performance and task requirements often take priority over cost. | Make optimization opportunities easy to discover. |
| Need for actionable insights | Participants responded positively to cost summaries and potential savings. | Explain recommendations and estimated savings clearly. |
| Organizational value | Participants identified potential benefits for startups and engineering teams. | Consider team-level visibility as a future opportunity. |

---

## 5. Product Decisions Influenced by Interviews

The conversations helped reinforce several product decisions:

1. **Simple workload entry:** Make it easy to describe workloads and understand their estimated costs.
2. **CSV import:** Allow users to analyze existing API usage data without manually entering every workload.
3. **Consolidated cost analysis:** Present estimated spending and optimization opportunities in one place.
4. **Model recommendations:** Help users evaluate cheaper alternatives based on workload requirements.
5. **Transparent savings estimates:** Clearly distinguish estimated savings from guaranteed reductions.

### Future Opportunities

The interviews also highlighted potential improvements worth exploring:

- **Deeper Usage Insights:** Provide more detailed cost breakdowns by provider, model, and workload, helping teams identify expensive tasks and potential optimization opportunities.
- **Live Spot Checks:** Validate model pricing and usage assumptions against current provider information.
- **Real-Time Price Alerts:** Notify users when supported model prices change so they can revisit optimization decisions.

These are future opportunities and are not claimed as implemented features.

---

## 6. Key Learning

The most important learning was that LLM cost optimization is not only about finding cheaper models.

It is also about reducing the effort required to understand spending, compare alternatives, and identify where optimization makes sense.

The interviews also revealed an important distinction: individual developers may understand model selection but still lack access to the organizational billing information required for broader cost optimization.

TokenLens addresses the initial discovery problem by bringing workload analysis, cost estimates, and optimization recommendations into one accessible workflow.

---

## 7. Limitations and Next Steps

These three interviews provide early qualitative insights, not proof of market-wide demand.

The participants did not provide verified organizational spending figures, so the conversations cannot establish actual savings or quantify the size of the problem.

Future research should include:

- Interviewing more developers, DevOps engineers, and engineering managers.
- Speaking with people who have direct access to organizational API billing data.
- Validating optimization estimates against actual usage and provider invoices.
- Testing whether users return to TokenLens when pricing or workloads change.

**Conclusion:** The interviews provided useful early validation for TokenLens's focus on simplifying LLM API cost visibility and optimization. Further research with users who have access to real organizational spending data is needed to validate the opportunity more thoroughly.