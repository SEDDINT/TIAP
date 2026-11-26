"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Health, Review } from "@/lib/types";

const examples = [
  {
    title: "Product investment",
    text: "Our company has invested $200,000 in a software product. Customer adoption is low, and we have no reliable forecast of future demand. Some of us want to keep funding it primarily because we've already spent so much. Should we continue?",
  },
  {
    title: "Hiring decision",
    text: "We interviewed a candidate right after someone who performed very poorly. The new candidate seemed impressive by comparison, but we haven't checked their performance against the job criteria or the other applicants. I want to offer them the role.",
  },
  {
    title: "Project timeline",
    text: "We estimated this software migration will take three weeks, although our last four similar migrations required between six and ten weeks. The team believes this time will be different because everyone is motivated.",
  },
];

function ReviewView({ review }: { review: Review }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [copyMessage, setCopyMessage] = useState("Copy review");

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    heading.current?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
      block: "start",
    });
  }, [review]);

  async function copyReview() {
    const paragraphs = [review.decision_summary];
    for (const finding of review.findings) {
      paragraphs.push(
        `${finding.bias_name}: ${finding.concern}\nEvidence: ${finding.evidence_quote}\nAlternative: ${finding.alternative_explanation}`,
      );
    }
    for (const question of review.questions) {
      paragraphs.push(`Question: ${question}`);
    }
    if (review.missing_information.length > 0) {
      paragraphs.push(
        `Missing information: ${review.missing_information.join("; ")}`,
      );
    }
    paragraphs.push(`Next step: ${review.next_step}`);
    paragraphs.push(`Limitations: ${review.limitations}`);

    try {
      await navigator.clipboard.writeText(paragraphs.join("\n\n"));
      setCopyMessage("Copied");
    } catch {
      setCopyMessage("Copy unavailable");
    }
  }

  let title = "What to consider";
  if (review.status === "clarify") {
    title = "A little more context";
  } else if (review.status === "no clear bias") {
    title = "No clear bias";
  }

  return (
    <section className="review" aria-labelledby="review-title">
      <div className="section-heading">
        <h2 id="review-title" ref={heading} tabIndex={-1}>
          {title}
        </h2>
        <button className="button-text" type="button" onClick={copyReview}>
          <span aria-live="polite">{copyMessage}</span>
        </button>
      </div>

      {review.findings.length === 0 && (
        <p>
          {review.status === "clarify"
            ? "A key detail is missing. Consider the questions below before drawing a conclusion."
            : "Your explanation does not show a clear reasoning bias. That is a limited assessment of what you shared."}
        </p>
      )}

      {review.findings.map((finding) => (
        <article className="finding" key={finding.bias_id}>
          <h3>{finding.bias_name}</h3>
          <p>{finding.concern}</p>
          <blockquote>
            <span className="detail-label">From your decision</span>
            <p>“{finding.evidence_quote}”</p>
          </blockquote>
          <details>
            <summary>Another explanation</summary>
            <p>{finding.alternative_explanation}</p>
          </details>
        </article>
      ))}

      {review.questions.length > 0 && (
        <div className="review-section">
          <h3>Questions to consider</h3>
          <ol>
            {review.questions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ol>
        </div>
      )}

      <div className="next-step">
        <h3>Next step</h3>
        <p>{review.next_step}</p>
      </div>

      <details className="review-details">
        <summary>About this review</summary>
        <div className="details-content">
          {review.missing_information.length > 0 && (
            <div>
              <h3>Missing information</h3>
              <ul>
                {review.missing_information.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          <p>{review.limitations}</p>
          {review.validation.rejected_findings > 0 && (
            <p>
              Some findings were removed because they did not pass the evidence
              checks.
            </p>
          )}
        </div>
      </details>
    </section>
  );
}

export default function Home() {
  const [decision, setDecision] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [health, setHealth] = useState<Health | null>(null);
  const [checkingSetup, setCheckingSetup] = useState(true);
  const [connectionError, setConnectionError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const examplePicker = useRef<HTMLDetailsElement>(null);
  const errorMessage = useRef<HTMLParagraphElement>(null);

  async function checkSetup() {
    setCheckingSetup(true);
    setConnectionError("");
    try {
      const response = await fetch("/api/health", {
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      const data: Health = await response.json();
      setHealth(data);
    } catch {
      setHealth(null);
      setConnectionError(
        "The local service could not be reached. Open Ollama, then check again.",
      );
    } finally {
      setCheckingSetup(false);
    }
  }

  useEffect(() => {
    void checkSetup();
  }, []);

  useEffect(() => {
    if (error) {
      errorMessage.current?.focus();
    }
  }, [error]);

  function updateDecision(text: string) {
    setDecision(text);
    setReview(null);
    setError("");
  }

  function chooseExample(text: string) {
    updateDecision(text);
    if (examplePicker.current) {
      examplePicker.current.open = false;
    }
    document.getElementById("decision")?.focus();
  }

  async function submitDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      loading ||
      checkingSetup ||
      health?.status !== "ready" ||
      decision.trim().length < 20
    ) {
      return;
    }

    setLoading(true);
    setError("");
    setReview(null);
    if (examplePicker.current) {
      examplePicker.current.open = false;
    }

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision: decision.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error || "The review could not be completed. Please try again.",
        );
      }
      setReview(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "The local service could not be reached.",
      );
    } finally {
      setLoading(false);
    }
  }

  const ready = health?.status === "ready" && !checkingSetup;
  const setupNeeded = !checkingSetup && !ready;
  let connectionLabel = "Checking connection";
  if (ready) {
    connectionLabel = "Local model ready";
  } else if (setupNeeded) {
    connectionLabel = "Connection needed";
  }

  return (
    <div className="app">
      <header className="app-header">
        <span className="wordmark" aria-label="TIAP">
          TIAP<span aria-hidden="true">.</span>
        </span>
        <span className="connection" role="status">
          <span
            className={`connection-mark ${ready ? "is-ready" : ""}`}
            aria-hidden="true"
          />
          {connectionLabel}
        </span>
      </header>

      <main id="main-content">
        <div className="intro">
          <h1>A second perspective.</h1>
          <p>
            Describe your decision. TIAP checks the reasoning and helps you see
            what you might be missing.
          </p>
        </div>

        <form
          className="composer"
          onSubmit={submitDecision}
          aria-label="Review a decision"
        >
          <div className="field-heading">
            <label htmlFor="decision">Your decision</label>
            <span className="character-count" id="decision-count">
              {decision.length.toLocaleString("en-US")} / 8,000
            </span>
          </div>
          <textarea
            id="decision"
            value={decision}
            maxLength={8000}
            minLength={20}
            readOnly={loading}
            onChange={(event) => updateDecision(event.target.value)}
            aria-describedby="decision-hint decision-count"
            placeholder="What are you deciding, and why? Include the evidence and alternatives you have considered."
            rows={7}
          />
          <p className="field-hint" id="decision-hint">
            Include your reasons, not just the outcome. At least 20 characters.
          </p>

          {setupNeeded && (
            <div className="connection-notice" role="status">
              <div className="notice-heading">
                <p>
                  {connectionError ||
                    "Your local model needs attention before you can start a review."}
                </p>
                <button
                  className="button-secondary"
                  type="button"
                  onClick={checkSetup}
                >
                  Check again
                </button>
              </div>
              {health?.problems.length ? (
                <details>
                  <summary>Setup details</summary>
                  <ul>
                    {health.problems.map((problem) => (
                      <li key={problem}>{problem}</li>
                    ))}
                  </ul>
                  <p>
                    See RUN.txt in the project folder for setup instructions.
                  </p>
                </details>
              ) : null}
            </div>
          )}

          <div className="form-actions">
            <details className="example-picker" ref={examplePicker}>
              <summary>Try an example</summary>
              <div className="example-options">
                {examples.map((example) => (
                  <button
                    className="button-text"
                    type="button"
                    key={example.title}
                    disabled={loading}
                    onClick={() => chooseExample(example.text)}
                  >
                    {example.title}
                  </button>
                ))}
              </div>
            </details>
            <button
              className="button-primary"
              type="submit"
              disabled={loading || !ready || decision.trim().length < 20}
            >
              {loading && <span className="spinner" aria-hidden="true" />}
              {loading ? "Reviewing…" : "Review decision"}
            </button>
          </div>

          {loading && (
            <p className="progress-message" role="status">
              Local reviews can take a few minutes.
            </p>
          )}
          {error && (
            <p
              className="error-message"
              role="alert"
              ref={errorMessage}
              tabIndex={-1}
            >
              {error}
            </p>
          )}
        </form>

        {review && <ReviewView review={review} />}
      </main>
    </div>
  );
}
