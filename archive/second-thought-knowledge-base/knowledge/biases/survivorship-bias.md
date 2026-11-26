---
id: "survivorship-bias"
name: "Survivorship Bias"
aliases: ["survivor bias", "survival-conditioned sampling"]
category: "selection_and_sampling"
related_biases: ["swimmers-body-illusion", "base-rate-neglect", "confirmation-bias"]
reference_ids: ["denrell-2003", "brown-etal-1992", "heckman-1979"]
schema_version: "1.0.0"
language: "en"
scientific_status: "established_research_topic_with_context_dependent_evidence"
reviewed_on: "2026-11-18"
---

# Survivorship Bias

## Scientific foundation — definition

An inference distorted because observation or inclusion depends on survival, persistence, completion, or continued visibility, while excluded cases are relevant to the target claim. A selected sample alone is not a cognitive error: the concern is treating it as adequate evidence for a broader population or causal conclusion.

## Scientific foundation — mechanism

Outcome-dependent inclusion changes what can be learned from observed cases. An observer may infer that a practice produces success when unsuccessful users of that practice have disappeared. This can arise from the data pipeline without a motivated psychological process.

## Scientific foundation — empirical and theoretical evidence

- Denrell models misleading managerial beliefs from undersampling failure [denrell-2003].
- Brown and colleagues show that survivorship truncation can create apparent performance persistence in a financial model [brown-etal-1992].
- Heckman provides a formal account of selection-dependent estimation [heckman-1979].

Source IDs link to the claim-support and access notes in `references/bibliography.json`. The business examples below are original illustrations, not study results.

## Scientific foundation — limitations and debates

- These are methodological and domain-specific foundations, not a personality diagnosis or a universal estimate of bias frequency.
- Survivor-only data can answer questions explicitly restricted to current survivors. Missing failures do not imply the observed practice is harmful.
- Finding failures improves coverage but does not by itself remove confounding or establish a causal effect.

## Scientific foundation — relationships and differential interpretation

- Use this label for survival/completion/visibility filtering followed by unjustified generalization.
- Use the swimmer label when pre-existing selection traits are attributed to participation. Use base-rate neglect when a relevant prior is available but underweighted.
- Filtering evidence by whether it agrees with a belief is confirmation bias; filtering by survival need not be intentional. Avoid attaching all three labels to one missing-denominator problem.

## Detection criteria and abstention

### Observable reasoning patterns

- Generalizing current-client results to all original clients after churned clients are removed.
- Inferring a recipe for success from visible winners without considering unsuccessful adopters.
- Reporting a completion-only success rate as the success rate for all enrolled participants.

### Minimum evidence required

All applicable elements below are required before raising this concern as supported:

- Identify the target population and the actual observed sample.
- Show that inclusion depends on survival or a related outcome.
- Locate the broader inference that requires the missing cases; a list of winners alone is insufficient.

### Evidence that strengthens the interpretation

- A registry shows excluded closures, dropouts or delistings.
- Including excluded cases changes the estimate or the claimed practice–success relationship.

### Evidence that weakens or contradicts the interpretation

- A complete inception cohort includes failures and departures.
- The decision concerns only current active entities, with no claim about original entrants.
- An explicit sampling correction has defensible assumptions and sensitivity checks.

### Clarify or abstain

- The user only wants creative inspiration or a tentative starting framework from success stories.
- Neither the sampling process nor the scope of the inference is known: clarify first.
- Do not infer bias from business failure, persistence, or admiration for a successful company alone.

Describe a potential problem in the stated reasoning, cite the user’s evidence, and keep confidence proportionate. A poor outcome never proves this bias; do not infer a stable personal trait.

## Business examples — supported concerns

### survivorship-bias-example-positive-1

**Scenario:** A franchisor calculates payback using only branches still trading after five years. Its archive contains closed branches, but it excludes them and advertises the resulting payback period to all new franchisees.

**Interpretation:** Survival determines inclusion, while the claim concerns all new entrants; closure outcomes are relevant.

### survivorship-bias-example-positive-2

**Scenario:** A learning provider reports that almost everyone benefits from its course using interviews only with graduates. It knows many enrolled learners dropped out after struggling, yet treats the graduate-only interviews as evidence for all enrollees.

**Interpretation:** Completion-related exclusion can distort the generalization; the concern is not merely using interviews.

### survivorship-bias-example-positive-3

**Scenario:** A consultant recommends a highly concentrated inventory strategy because today’s successful retailers use it. Bankruptcy records show other adopters disappeared, but the consultant says current winners alone establish that the strategy is generally reliable.

**Interpretation:** The success claim is inferred from visibility after failures have been excluded.

## Business examples — rational counterexamples

### survivorship-bias-example-counterexample-1

**Scenario:** A product team interviews successful customers to generate interface ideas and explicitly plans to test the ideas with a broader sample.

**Interpretation:** Creative inspiration and provisional hypothesis generation do not assert a population success rate.

### survivorship-bias-example-counterexample-2

**Scenario:** An account manager uses active-customer records to schedule next month’s support calls and makes no claim about historical retention or all previous customers.

**Interpretation:** The target population is current customers; excluding former customers matches the task.

## Business examples — clarification required

### survivorship-bias-example-ambiguous-1

**Scenario:** A founder wants to adopt an operating practice after reading several winner profiles.

**Interpretation:** Ask whether this is inspiration or evidence of general effectiveness, and whether unsuccessful adopters were considered.

### survivorship-bias-example-ambiguous-2

**Scenario:** A supplier says long-standing clients report excellent service and recommends renewing.

**Interpretation:** Ask whose renewal decision this informs, how the sample was chosen, and whether departed clients had relevant different experiences.

## Critical-thinking questions

1. Which population should this conclusion apply to?
2. Who could be absent because they closed, left, failed, or stopped reporting?
3. How were the observed cases selected?
4. What happens to the conclusion when unsuccessful adopters are included?
5. What evidence would distinguish the practice’s effect from the process that made these cases visible?

## Mitigation strategies and evidence qualifications

### Technique 1

Reconstruct an inception cohort, retaining exits and missing outcomes as separate categories.

**Evidence and qualification:** Methodological safeguard derived from selection theory, not a tested conversational cure [heckman-1979].

### Technique 2

Compare successful and unsuccessful adopters and non-adopters; inspect causes of missingness.

**Evidence and qualification:** Improves identification of the sampling problem; causal interpretation still requires a suitable design [denrell-2003].

### Technique 3

Report the population, exclusions, follow-up and sensitivity to unobserved cases.

**Evidence and qualification:** Analytical safeguard; do not assign missing cases an invented outcome [brown-etal-1992].

## Academic references

[denrell-2003] Denrell, J. (2003). Vicarious Learning, Undersampling of Failure, and the Myths of Management. *Organization Science*, 14(3), 227–243. https://doi.org/10.1287/orsc.14.2.227.15164

[brown-etal-1992] Brown, S. J., Goetzmann, W., Ibbotson, R. G., Ross, S. A. (1992). Survivorship Bias in Performance Studies. *The Review of Financial Studies*, 5(4), 553–580. https://doi.org/10.1093/rfs/5.4.553

[heckman-1979] Heckman, J. J. (1979). Sample Selection Bias as a Specification Error. *Econometrica*, 47(1), 153–161. https://doi.org/10.2307/1912352
