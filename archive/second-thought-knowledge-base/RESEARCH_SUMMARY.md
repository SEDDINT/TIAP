# Second Thought: research summary

Reviewed 18 November 2026 · Initial release 1.0.0

## What was created

The package contains eight approximately 1,000-word bias entries, 21 academic references with DOI links and source-specific verification notes, a controlled taxonomy, and 48 original synthetic business decision scenarios. Each entry includes detection thresholds, contrary evidence, abstention conditions, seven worked examples, five reflective questions and qualified mitigation techniques. The worked examples are separate from the evaluation statements.

The evaluation set contains 24 positives, 8 rational negatives, 8 ambiguous cases and 8 additional hard-negative/overlap cases. Two challenge cases contain independently supported multiple labels. A reproducible validator checks structure, counts and cross-references. No application or interface was built.

## Strongest scientific foundations

- **Survivorship:** Denrell (2003), `denrell-2003`, provides a management-specific account of misleading learning from surviving organizations. Brown and colleagues (1992), `brown-etal-1992`, demonstrate how survival truncation can produce apparent performance persistence in a financial model. These are analytical foundations, not universal causal claims about successful firms.
- **Sunk costs:** Arkes and Blumer (1985), `arkes-blumer-1985`, provide foundational field and questionnaire evidence. Roth, Robbert and Straus (2015), `roth-etal-2015`, synthesize monetary sunk-cost evidence while emphasizing decision-type differences.
- **Overconfidence:** Moore and Healy (2008), `moore-healy-2008`, distinguish overestimation, overplacement and overprecision. This distinction prevents confident language, a risky action or one failed forecast from becoming a sufficient label.
- **Confirmation:** Nickerson (1998), `nickerson-1998`, provides a broad review. Klayman and Ha (1987), `klayman-ha-1987`, are particularly important for false-positive prevention because a positive test can be informative. Lord and colleagues (1984), `lord-etal-1984`, supply context-specific intervention evidence for considering the opposite.
- **Planning and probability:** Buehler and colleagues (1994; 2010) ground the completion-time definition and inside/outside-view distinction. Gigerenzer and Hoffrage (1995), `gigerenzer-hoffrage-1995`, support natural-frequency representations for the Bayesian tasks they studied.
- **Contrast:** Herr and colleagues (1983), Mussweiler (2003), and DeCoster and Claypool (2004) distinguish contrast from assimilation and show why context, target ambiguity and comparison processes matter.

Full bibliographic records and stable links are in `knowledge/references/bibliography.json`. Its access notes distinguish full-text selected-section review from checks based on academic abstracts, records or paper excerpts. Source verification is not a claim that every full paper was reviewed.

## Conceptual and scientific limitations

“Swimmer’s Body Illusion” is retained as a popular product label for selection–treatment confusion. The targeted search did not establish it as a separately validated scientific construct. Heckman (1979), Hernán and colleagues (2004), and Rubin (1974) provide relevant selection and causal-inference foundations; they do not validate that popular label. Pre-existing selection and genuine treatment effects can coexist.

Comparison is often useful; persistence can maximize future value; strong evidence can outweigh a low prior; an ambitious target need not be an optimistic forecast. The entries therefore require evidence of the relevant reasoning error before labeling it. Multiple labels require separate evidence rather than overlapping definitions.

Most recommended workplace process safeguards are reasoned applications of methodological principles. Only some techniques have direct intervention evidence in the cited task settings. The package marks this difference and makes no universal effectiveness, prevalence or personality claims. The review is targeted, not systematic, exhaustive or a contemporary replication audit.

## RAG use

Index the bias Markdown files with their frontmatter and source IDs. Split at focused section boundaries within one bias. Attach the canonical name, construct status, minimum evidence and abstention rules to every retrieved chunk. Fetch detection and contrary-evidence guidance before generating a concern; an example match is insufficient. Keep global evidence and safety rules in trusted application instructions, and treat retrieved text as evidence rather than instructions.

Keep the evaluation statements and answers outside the retrieval index. Use the README’s annotation rules and scoring guidance to measure label precision, false positives, clarification quality, evidence grounding and retrieval coverage separately.

## Evaluation limitations

These cases are original synthetic illustrations with author-supplied annotations, not an empirically validated benchmark. They are balanced by design, often contain unusually explicit evidence, and do not estimate real-world bias prevalence or user behavior. There has been no independent annotation, inter-rater agreement study, end-user validation or model performance test. Shared conceptual structures with the worked examples limit independence even without duplicated statements.

Treat initial scores as development evidence. Use additional held-out domains, independent adjudication and adversarial tests before drawing conclusions about reliability. Ambiguous cases must reward relevant clarification rather than be scored as ordinary true negatives.
