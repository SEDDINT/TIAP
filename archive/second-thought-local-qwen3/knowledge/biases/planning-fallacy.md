---
id: "planning-fallacy"
name: "Planning Fallacy"
aliases: ["optimistic completion-time prediction", "inside-view scheduling bias"]
category: "forecasting_and_planning"
related_biases: ["overconfidence-effect", "base-rate-neglect"]
reference_ids: ["buehler-etal-1994", "buehler-etal-2010", "forsyth-burt-2008"]
schema_version: "1.0.0"
language: "en"
scientific_status: "established_research_topic_with_context_dependent_evidence"
reviewed_on: "2026-11-18"
---

# Planning Fallacy

## Scientific foundation — definition

Overly optimistic predictions of task-completion time, particularly when relevant past experience indicates longer durations but a favorable task-specific plan dominates the forecast. This entry uses a deliberately narrow completion-time definition; cost and benefit errors may be related but require their own evidence.

## Scientific foundation — mechanism

An inside view builds a favorable sequence of intended actions, while disruptions and relevant past durations receive insufficient attention. Motivation, social incentives and memory can also matter; an overrun alone cannot establish the mechanism.

## Scientific foundation — empirical and theoretical evidence

- Buehler and colleagues found optimistic completion forecasts and plan-focused reasoning; linking past experience to predictions reduced the bias in one study [buehler-etal-1994].
- Their later review discusses definitional complexities and multiple origins [buehler-etal-2010].
- Forsyth and Burt found larger summed subtask allocations than whole-task allocations [forsyth-burt-2008].

Source IDs link to the claim-support and access notes in `references/bibliography.json`. The business examples below are original illustrations, not study results.

## Scientific foundation — limitations and debates

- A deadline, aspiration, bid or incentive target is not necessarily a sincere forecast. Deliberate strategic understatement is a different explanation.
- A genuinely changed process can justify faster estimates. Compare task scope, staffing, dependencies and reference-class relevance.
- More detailed planning or longer estimates are not automatically more accurate. Historical estimates may themselves be unreliable.
- A single delay from an unforeseeable disruption does not establish a planning fallacy.

## Scientific foundation — relationships and differential interpretation

- Prefer this label when the evidence is a favorable completion forecast that discounts relevant duration experience.
- Do not add base-rate neglect for the same ignored schedule history or overconfidence for the same optimistic estimate without independent evidence.
- Overprecision about a realistic central duration is overconfidence; it is not necessarily optimistic underestimation.

## Detection criteria and abstention

### Observable reasoning patterns

- The forecast repeats a historically unrealistic duration without a relevant process change.
- A best-case task sequence is presented as the likely completion date while known dependencies are omitted.
- Past comparable delays are dismissed as exceptions although the same mechanisms remain active.

### Minimum evidence required

All applicable elements below are required before raising this concern as supported:

- Identify an actual forecast of completion time rather than a target.
- Identify comparable historical duration evidence or known omitted scheduling constraints.
- Show that favorable plan-based reasoning overrides that information without an adequate adjustment.

### Evidence that strengthens the interpretation

- Recorded estimates repeatedly understate completion times for similar scope.
- The same delays recur and remain unresolved in the new plan.

### Evidence that weakens or contradicts the interpretation

- New automation or scope reduction has credible measured effects sufficient to explain a shorter duration.
- The forecast incorporates comparable duration distributions and dependency risks.
- The date is explicitly an aspirational commitment and the realistic forecast is separate.

### Clarify or abstain

- Only a deadline or ambition is reported: clarify whether it is a forecast.
- No basis for assessing task similarity or duration is available.
- Do not infer the bias just because a project is late or expensive.

Describe a potential problem in the stated reasoning, cite the user’s evidence, and keep confidence proportionate. A poor outcome never proves this bias; do not infer a stable personal trait.

## Business examples — supported concerns

### planning-fallacy-example-positive-1

**Scenario:** A translation agency forecasts the same short turnaround that several comparable jobs repeatedly exceeded because of client review. It builds a draft-only schedule and dismisses client review as exceptional although the same approval process remains.

**Interpretation:** A favorable task sequence overrides comparable delay mechanisms.

### planning-fallacy-example-positive-2

**Scenario:** A warehouse move is forecast to finish during a weekend based on packing and transport alone. The planner knows mandatory inspections typically add several working days but leaves them out because the intended sequence feels simple.

**Interpretation:** Known completion constraints are omitted from the sincere forecast.

### planning-fallacy-example-positive-3

**Scenario:** A marketing team predicts a launch in half the time of its comparable prior launches. Staffing and scope are unchanged, but it assumes each approval will occur immediately and dismisses repeated prior waits without evidence of improvement.

**Interpretation:** The shorter forecast depends on unsupported exception-making for recurrent delays.

## Business examples — rational counterexamples

### planning-fallacy-example-counterexample-1

**Scenario:** A publisher predicts a shorter production cycle after independently measured automation removes the bottleneck; the forecast incorporates remaining review delays.

**Interpretation:** A genuine process change can justify a shorter duration.

### planning-fallacy-example-counterexample-2

**Scenario:** A project manager sets a challenging internal deadline while reporting a separate realistic completion range for funding and capacity decisions.

**Interpretation:** An aspiration is distinguished from a forecast.

## Business examples — clarification required

### planning-fallacy-example-ambiguous-1

**Scenario:** A team says a new integration will take two weeks.

**Interpretation:** Ask about similar tasks, scope, dependencies and whether this is a target or forecast.

### planning-fallacy-example-ambiguous-2

**Scenario:** An expansion project finishes later than expected after a new import ban.

**Interpretation:** Ask what was knowable at forecast time; the outcome alone does not show biased reasoning.

## Critical-thinking questions

1. Is this date a forecast, a deadline, or an aspiration?
2. How long did genuinely comparable tasks take, including interruptions?
3. Which differences make the current task faster or slower?
4. Which dependencies and waiting periods are absent from the step-by-step plan?
5. What completion range follows if typical disruptions recur?

## Mitigation strategies and evidence qualifications

### Technique 1

Start from recorded durations of comparable completed and delayed tasks, then justify adjustments.

**Evidence and qualification:** Outside-view logic is supported by task-forecasting research; reference-class quality matters [buehler-etal-1994; buehler-etal-2010].

### Technique 2

Break work into subtasks including waiting, integration, review and rework.

**Evidence and qualification:** Segmentation raises allocations in experiments; verify accuracy rather than assuming that a higher total is correct [forsyth-burt-2008].

### Technique 3

Keep the desired delivery date separate from the probabilistic forecast and track forecast error.

**Evidence and qualification:** Practical governance proposal; no guaranteed effect or numerical contingency percentage is established here.

## Academic references

[buehler-etal-1994] Buehler, R., Griffin, D., Ross, M. (1994). Exploring the “Planning Fallacy”: Why People Underestimate Their Task Completion Times. *Journal of Personality and Social Psychology*, 67(3), 366–381. https://doi.org/10.1037/0022-3514.67.3.366

[buehler-etal-2010] Buehler, R., Griffin, D., Peetz, J. (2010). The Planning Fallacy: Cognitive, Motivational, and Social Origins. *Advances in Experimental Social Psychology*, 43, 1–62. https://doi.org/10.1016/S0065-2601(10)43001-4

[forsyth-burt-2008] Forsyth, D. K., Burt, C. D. B. (2008). Allocating Time to Future Tasks: The Effect of Task Segmentation on Planning Fallacy Bias. *Memory & Cognition*, 36(4), 791–798. https://doi.org/10.3758/MC.36.4.791
