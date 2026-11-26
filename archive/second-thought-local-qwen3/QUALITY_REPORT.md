# Quality assurance report

Release 1.0.0 · Reviewed 18 November 2026

## Source and scientific review

All 21 academic references were checked against reliable publication records, including publisher pages, PubMed, JSTOR and author-institution records. Bibliographic fields include authors, publication year, full title, venue, volume, issue where applicable, page range and DOI. Claim-support notes and source-specific limitations are recorded for every reference.

Some checks used indexed academic abstracts or original-paper excerpts because full-text access was restricted. Only the Roth meta-analysis is marked as full-text selected-section access. This limits the detail that can responsibly be attributed to those sources. The entries do not report unverified experimental effect sizes or fabricated quotations, and no full-text review of every source is claimed.

Two metadata details were explicitly resolved: Denrell’s article belongs to volume 14, issue 3, although its registered DOI contains `14.2`; Roth and colleagues appeared online in 2014 but in the 2015 journal volume. Journal-volume years are used consistently. DOI syntax validation below is separate from publication-record verification; it does not itself establish that a DOI resolves.

No direct validation of a distinct construct named “Swimmer’s Body Illusion” was identified in the targeted search. The entry and taxonomy explicitly mark it as a popular label; its academic references support underlying causal and selection concepts. This is a bounded search conclusion, not a proof of absence from all scholarship.

The research search prioritized publisher and academic records for the eight concepts and exact-title verification of included studies. Key search terms included the eight bias names; selection bias, confounding and treatment effects; the trouble with overconfidence; confirmation and positive testing; completion-time prediction; and natural-frequency Bayesian reasoning. This was not a preregistered systematic search and no exhaustive inclusion flow or publication-bias analysis is claimed.

## Content and annotation review

- All eight entries use the same 12 focused sections and six required frontmatter fields, with additional version/status metadata.
- Each contains 3 supported concerns, 2 rational counterexamples, 2 clarification cases, 5 questions and 3 mitigation techniques with qualifications.
- Detection requires specific reasoning evidence. Missing information, poor outcomes and confidence alone are insufficient. Contradicting evidence and abstention conditions are explicit.
- Survivor-dependent sampling, pre-participation selection, directional evidence filtering and prior neglect are distinguished rather than treated as synonyms.
- Prospective switching costs and remaining asset value are separated from irrecoverable expenditure.
- Contrast is distinguished from legitimate relative comparison and other context effects.
- Overconfidence subtypes, forecast versus target, probability versus action, and realistic central forecasts versus narrow intervals are explicitly separated.
- The two multilabel challenge cases contain independent reasoning patterns. Schedule-history evidence alone is not assigned multiple labels.
- Business examples and evaluation counts are synthetic case facts, not empirical findings attributed to citations.
- No evaluation statement is duplicated verbatim in a retrieval entry. Conceptual similarity remains and is disclosed.
- Ambiguous cases have no established labels and request missing evidence; they are distinct from rational negatives.
- Mitigations distinguish directly tested task-specific techniques from methodological and governance proposals.

The source mapping and annotation review were performed during authoring, not by an independent psychologist or annotation panel. The report does not claim inter-rater agreement, clinical validation, causal detection accuracy, or measured model performance.

## Reproducible structural validation

Run `python3 validate_knowledge.py` from the extracted package root. It uses only the Python standard library and does not contact the internet.

The completed run passed **709 checks** covering JSON parsing, required files, reference and bias IDs, common Markdown structure, example/question counts, per-bias scenario distribution, evidence-label alignment, exclusions, behavior rules, overconfidence subtypes and absence of verbatim evaluation statements from the retrieval entries.

| Checked item | Result |
| --- | ---: |
| Bias entries | 8 |
| Academic reference records | 21 |
| Positive evaluation cases | 24 |
| Rational negative cases | 8 |
| Ambiguous cases | 8 |
| Additional hard-negative/overlap cases | 8 |
| Total evaluation cases | 48 |
| Supported label assignments | 31 |
| Multilabel cases | 2 |
| Zero-label hard negatives | 3 |
| JSON files parsed | 3 |
| Structural assertions passed | 709 |

The 48 cases imply 29 expected identification responses, 8 clarification responses and 11 no-clear-bias responses. This is a dataset composition statement, not a model result. The validator is an integrity check, not proof of scientific truth or scenario validity.

## Outstanding validation

No embeddings, vector search, application guardrails or LLM were executed. Adversarial probes and scoring guidance are provided in the README for subsequent implementation. Independent expert review, fresh held-out scenarios, multiple annotators, real user inputs and empirical model evaluation remain necessary to assess reliability beyond this initial synthetic set.
