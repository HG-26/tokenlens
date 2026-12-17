# CUSTOMER_CONVERSATIONS.md

# Customer Discovery Conversations

**Purpose:** Understand how developers and engineering professionals currently manage LLM API costs, what challenges they face, and whether a dedicated optimization platform like TokenLens could help.

Three conversations were conducted with professionals working in technology roles who have experience with AI/LLM-related development and infrastructure.

---

## Conversation 1 — Shobhit Goel

**Role:** DevOps Engineer  
**Company:** Mismo Systems  
**Company stage:** Not disclosed  
**Approximate monthly LLM spend:** Not available — the participant did not have access to exact organizational spending figures.

### Key observations

The conversation revealed that LLM API cost optimization was not currently a major focus in his day-to-day work. Although understanding API costs is useful, investigating different providers, searching the web, and comparing pricing manually can be frustrating.

He indicated that developers often do not have a dedicated platform to bring cost information and optimization opportunities together. As a result, the problem can get overlooked rather than actively addressed.

TokenLens was seen as potentially useful because it could provide a consolidated summary of workloads, estimated costs, and possible optimization opportunities without requiring extensive manual research.

### Direct quotes

1. ""I usually check LLM API costs through the billing sections of provider websites, but I don't explore them in depth because the information is complex."
2. "I wasn’t thinking much about cost optimization because my work is in DevOps, where getting the best-performing model matters more than the budget. But your tool made me think: why not use a cheaper model if it can get the same work done?"
3. “Yes, your tool made me think. After seeing my CSV file analyzed and how much I could potentially save, I would definitely consider alternatives I find online and also explore services that offer cheaper credits.”"

### Most surprising insight

Cost optimization was not necessarily being ignored because it lacked value. It was being overlooked because investigating it required additional effort and there was no dedicated workflow.

### Product impact

This conversation reinforced the need for a simple cost overview and actionable optimization summary rather than another complicated analytics dashboard.

---

## Conversation 2 — Pratyush Bindal

**Role:** Member of Technical Staff 1
**Company:** Nutanix  
**Company stage:** Established technology company; exact stage not applicable.  
**Approximate monthly LLM spend:** Not available — organizational spending information was not accessible.

### Key observations

The discussion highlighted the difficulty of making informed LLM cost optimization decisions when pricing information, model comparisons, and usage details are spread across different sources.

The participant described the effort involved in searching online and consulting AI tools to understand cost optimization. Without a dedicated platform, it becomes difficult to get a consolidated picture and confidently evaluate potential improvements.

TokenLens was considered a useful starting point because it could summarize workload costs and provide an initial direction for further optimization decisions.

### Direct quotes

1. “I mainly use AI websites to research and compare model prices based on the quality of their output. Then, I choose the LLM model that best fits my requirements.”
2. “There should be a universal platform where API cost data from all providers can be analyzed in one place. This would give users a broader perspective on potential savings. For startups, even small cost savings can make a difference, and having this kind of platform could become a major advantage and competitive edge in the future.”
3. “The UI gave me valuable insights into my API costs across various parameters and made me think more seriously about cost optimization. It also helped me consider separating my tasks based on the quality required and the type of work. I would feel really happy that I would save a significant amount on my API bill next month through this TokenLens's Analysis.”

### Most surprising insight

Even technical professionals may not actively investigate optimization opportunities when the information-gathering process itself becomes time-consuming.

### Product impact

This conversation strengthened the importance of making model comparisons and optimization recommendations understandable, transparent, and easy to evaluate.

---

## Conversation 3 — Pushkar Jain

**Role:** AI Generalist
**Company:** Northcorp Software
**Company stage:** Not disclosed  
**Approximate monthly LLM spend:** Not available — the participant did not have reliable access to organizational API spending data.

### Key observations

The conversation focused on the practical challenges of understanding AI model usage and optimization opportunities.

Although an AI/ML engineer may understand model selection and API usage, obtaining a complete view of organizational spending can still be difficult. Individual engineers may not have access to billing information or enough monthly usage data to independently calculate the overall optimization opportunity.

The participant saw potential in TokenLens as a platform that could provide an initial summary of model usage, estimated expenses, and possible cost-saving approaches.

The discussion also highlighted the potential value of continuously monitoring model pricing and usage rather than relying only on occasional manual checks.

### Direct quotes

1. “When I work, I usually subscribe to an API plan and keep switching between models based on the type of work I'm doing. I don't pay much attention to the costs because I'm already choosing models according to the task requirements.”
2. “I have limited visibility into the organization's spending data because I don't have access to it. I can only see my own account's usage. I would suggest TokenLens to my seniors so they can get at least some visibility into API costs and optimization opportunities, which could be a game changer.”
3. “I would recommend adding features like live model comparisons and deeper insights into model performance, usage, and cost optimization.”

### Most surprising insight

Having technical knowledge of AI models does not automatically mean having access to the financial information needed to optimize organizational API spending.

### Product impact

This conversation highlighted the potential value of broader model usage visibility, live optimization checks, and price-change notifications.

---

## Overall Findings

Across the three conversations, several common themes emerged:

1. **Low visibility:** Participants did not have reliable access to complete organizational LLM spending data.
2. **Manual research is frustrating:** Comparing providers, searching pricing pages, and asking AI tools for cost information takes additional effort.
3. **No dedicated workflow:** Cost optimization can be overlooked when there is no centralized platform for evaluating it.
4. **Value of a summary:** Participants saw potential in a platform that provides a consolidated overview and helps them identify where to investigate further.

## Product Decisions and Future Opportunities

These conversations reinforced the direction of TokenLens:

- Keep workload entry and CSV import straightforward.
- Provide a consolidated cost summary and explain optimization opportunities.
- Make model comparisons easier to understand.
- Clearly distinguish estimated savings from guaranteed savings.

Two additional opportunities emerged:

**1.Deeper Insights**

 Provide users with more detailed analysis of their LLM API usage, including cost breakdowns by provider, model, and workload; identify expensive tasks, highlight optimization opportunities, compare cost versus output quality, and show where cheaper models could deliver similar results. This will help users make more informed decisions rather than just viewing estimated savings.

**2. Live Spot Checks**

Explore a feature that checks model pricing and usage assumptions against current information, helping users get a broader view of optimization opportunities.

**3. Real-Time Price Alerts**

Explore notifications when supported model prices change, helping users revisit their optimization decisions without repeatedly checking provider websites.

These are future product opportunities, not features claimed to be implemented.

## Conclusion

The conversations suggest that the problem is not simply the cost of LLM APIs. It is also the effort required to understand, compare, and act on those costs.

TokenLens aims to reduce that effort by bringing workload analysis, cost estimates, and optimization opportunities into one accessible platform.

These conversations provided qualitative feedback, not statistically representative market validation. Further interviews and access to actual usage and spending data are needed to validate the opportunity.