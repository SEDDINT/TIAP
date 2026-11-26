---
id: "base-rate-neglect"
name: "Base-Rate Neglect"
aliases: ["base rate fallacy", "prior-probability neglect"]
category: "probabilistic_inference"
related_biases: ["survivorship-bias", "planning-fallacy", "overconfidence-effect"]
reference_ids: ["kahneman-tversky-1973", "bar-hillel-1980", "gigerenzer-hoffrage-1995"]
schema_version: "1.0.0"
language: "en"
scientific_status: "established_research_topic_with_context_dependent_evidence"
reviewed_on: "2026-11-18"
---

# Base-Rate Neglect

## Scientific foundation — definition

Giving insufficient weight to an applicable prior probability or reference-class frequency when combining it with case-specific evidence. The concern requires a relevant base rate and some basis for assessing the diagnostic value of the new evidence; unusual cases can legitimately differ from the average.

## Scientific foundation — mechanism

A vivid or representative description may seem more relevant than statistical background information. People may also confuse the probability of a signal given a condition with the probability of the condition given the signal. Presentation and perceived relevance affect performance.

## Scientific foundation — empirical and theoretical evidence

- Kahneman and Tversky report representative-description-based predictions insufficiently sensitive to priors and reliability [kahneman-tversky-1973].
- Bar-Hillel finds that perceived relevance influences base-rate integration [bar-hillel-1980].
- Gigerenzer and Hoffrage show benefits of natural-frequency formats in studied Bayesian inference tasks [gigerenzer-hoffrage-1995].

Source IDs link to the claim-support and access notes in `references/bibliography.json`. The business examples below are original illustrations, not study results.

## Scientific foundation — limitations and debates

- Reference classes can be disputed, outdated or nonexchangeable. Broad industry averages do not automatically govern a carefully selected subgroup.
- Strong diagnostic evidence can appropriately overwhelm a low prior.
- An action threshold depends on the costs of false alarms and misses; acting on a low probability need not indicate a high probability belief.
- Do not claim irrationality when the prior, sampling mechanism or signal accuracy is unknown.

## Scientific foundation — relationships and differential interpretation

- Survivorship bias distorts the observed sample; base-rate neglect can occur even when the population rate is accurately supplied.
- A planning case involving neglected duration history normally receives the more specific planning label.
- A point estimate being high does not establish overconfidence without evidence about uncertainty or accuracy.

## Detection criteria and abstention

### Observable reasoning patterns

- Treating signal sensitivity as the posterior probability despite a low prior and meaningful false positives.
- Rejecting an applicable subgroup rate solely because a generic case description sounds promising.
- Assigning the same posterior across materially different priors while keeping diagnostic evidence unchanged.

### Minimum evidence required

All applicable elements below are required before raising this concern as supported:

- Identify the target event and an applicable prior/reference class.
- Specify the user’s probability inference, not merely their action.
- Show underweighting relative to the signal’s diagnosticity or an explicitly dismissed relevant prior.

### Evidence that strengthens the interpretation

- The user accepts prior and likelihood figures but uses sensitivity alone as the posterior.
- A matched reference-class rate is explicitly excluded without new diagnostic information.

### Evidence that weakens or contradicts the interpretation

- A credible likelihood ratio supports a large posterior update.
- The prior is mismatched, stale or superseded by a better subgroup estimate.
- Low-cost precaution is justified even at a correctly assessed low probability.

### Clarify or abstain

- No suitable prior or signal performance is known: ask for the reference class and accuracy.
- A rare-event decision is made without any probability claim.
- The user offers evidence of a genuinely different process; assess its relevance rather than insisting on a broad average.

Describe a potential problem in the stated reasoning, cite the user’s evidence, and keep confidence proportionate. A poor outcome never proves this bias; do not infer a stable personal trait.

## Business examples — supported concerns

### base-rate-neglect-example-positive-1

**Scenario:** A payment team knows fraud is rare in the matched transaction group, but treats a screening tool’s sensitivity as the probability that any flagged payment is fraudulent, despite acknowledged false alarms.

**Interpretation:** It confuses a likelihood with a posterior and omits the applicable prior.

### base-rate-neglect-example-positive-2

**Scenario:** An investor accepts a matched sector cohort’s low probability of reaching profitability but sets a very high probability for a firm based only on a generic founder story that is equally common among failures.

**Interpretation:** The description supplies no diagnostic evidence warranting the dismissal of the accepted prior.

### base-rate-neglect-example-positive-3

**Scenario:** An insurer uses the same incident probability for two explicitly comparable customers with identical test results although their verified subgroup priors differ sharply and the test has modest diagnostic power.

**Interpretation:** The probability inference fails to incorporate relevant prior differences.

## Business examples — rational counterexamples

### base-rate-neglect-example-counterexample-1

**Scenario:** A security team investigates a low-probability alert because checking is inexpensive and missing a breach would be costly; it accurately states the low posterior probability.

**Interpretation:** An action threshold differs from a probability judgment.

### base-rate-neglect-example-counterexample-2

**Scenario:** A company updates away from a broad industry rate using a validated highly diagnostic signal and a more relevant subgroup rate.

**Interpretation:** Strong evidence and an appropriate reference class justify the update.

## Business examples — clarification required

### base-rate-neglect-example-ambiguous-1

**Scenario:** A lender believes an applicant with an unusually strong presentation is low risk.

**Interpretation:** Ask about the applicable default rate and the predictive value of the presentation.

### base-rate-neglect-example-ambiguous-2

**Scenario:** A buyer dismisses an industry failure rate as irrelevant to a supplier.

**Interpretation:** Ask which process or subgroup differences make the rate inapplicable and what replacement estimate is used.

## Critical-thinking questions

1. What is the event’s frequency in the most comparable group?
2. How was this case selected from that group?
3. How often would this signal appear when the event is absent?
4. Out of a common set of cases, how many true and false signals would we expect?
5. Is your proposed action based on the probability, the consequences, or both?

## Mitigation strategies and evidence qualifications

### Technique 1

Represent the prior and conditional evidence as nested natural-frequency counts from one common sample.

**Evidence and qualification:** Direct experimental support for studied inference problems; preserve denominators and natural-sampling structure [gigerenzer-hoffrage-1995].

### Technique 2

Check the reference class, then combine prior odds with the likelihood ratio when the inputs are credible.

**Evidence and qualification:** Normative inference aid; a formula does not repair unreliable or nonapplicable inputs [bar-hillel-1980].

### Technique 3

Separate probability estimation from the action threshold and costs of errors.

**Evidence and qualification:** Decision-analysis safeguard; not a specific tested debiasing treatment in these sources.

## Academic references

[kahneman-tversky-1973] Kahneman, D., Tversky, A. (1973). On the Psychology of Prediction. *Psychological Review*, 80(4), 237–251. https://doi.org/10.1037/h0034747

[bar-hillel-1980] Bar-Hillel, M. (1980). The Base-Rate Fallacy in Probability Judgments. *Acta Psychologica*, 44(3), 211–233. https://doi.org/10.1016/0001-6918(80)90046-3

[gigerenzer-hoffrage-1995] Gigerenzer, G., Hoffrage, U. (1995). How to Improve Bayesian Reasoning Without Instruction: Frequency Formats. *Psychological Review*, 102(4), 684–704. https://doi.org/10.1037/0033-295X.102.4.684
