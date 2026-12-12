import { randomUUID } from "node:crypto";
import { VERDICTS, type Claim, type Verdict } from "../types/claim.js";
import { ApiError } from "../errors/ApiError.js";

const MAX_CLAIMS = 20;
const MAX_CLAIM_LENGTH = 500;
const MAX_SUMMARY_LENGTH = 120;
const MAX_EXPLANATION_LENGTH = 1_000;

// A verdict is only kept when it is one we know and comes with an explanation.
function assessment(verdict: unknown, summary: unknown, explanation: unknown): Pick<Claim, "verdict" | "summary" | "explanation"> {
  const known = VERDICTS.includes(verdict as Verdict);
  const text = typeof explanation === "string" ? explanation.trim() : "";

  if (!known || !text || text.length > MAX_EXPLANATION_LENGTH) {
    const fallback = "No reliable assessment is available for this claim.";
    return { verdict: "insufficient", summary: fallback, explanation: fallback };
  }
  return { verdict: verdict as Verdict, summary: shortSummary(summary, text), explanation: text };
}

// The card shows the summary. If it is missing or too long, use the explanation's first sentence.
function shortSummary(summary: unknown, explanation: string): string {
  const text = typeof summary === "string" ? summary.trim() : "";
  if (text && text.length <= MAX_SUMMARY_LENGTH) return text;

  const firstSentence = explanation.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? explanation;
  return firstSentence.length <= MAX_SUMMARY_LENGTH ? firstSentence : `${firstSentence.slice(0, MAX_SUMMARY_LENGTH - 1).trimEnd()}…`;
}

// Finds the sentence in the article, ignoring differences in spacing and quote style.
function findInArticle(article: string, sentence: string) {
  const pattern = sentence
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\s+/g, "\\s+")
    .replace(/['‘’]/g, "['‘’]")
    .replace(/["“”]/g, '["“”]');
  return new RegExp(pattern).exec(article);
}

// AI output is not trusted: keep only well-formed claims we can trace to the article.
export function validateClaims(article: string, raw: unknown[]): Claim[] {
  const found: { position: number; claim: Claim }[] = [];

  for (const item of raw) {
    const { claim, originalSentence, verdict, summary, explanation } = (item ?? {}) as Record<string, unknown>;
    if (typeof claim !== "string" || typeof originalSentence !== "string") continue;
    if (!claim.trim() || !originalSentence.trim() || claim.length > MAX_CLAIM_LENGTH) continue;

    const match = findInArticle(article, originalSentence);
    if (!match) continue;

    found.push({
      position: match.index,
      // match[0] is the article's own wording, not the AI's copy of it.
      claim: { id: randomUUID(), claim: claim.trim(), originalSentence: match[0], ...assessment(verdict, summary, explanation) },
    });
  }

  // An empty list means "no claims", so it must not hide a bad AI response.
  if (raw.length > 0 && found.length === 0) {
    throw new ApiError(502, "ai_error", "The AI service could not process this text");
  }

  return found
    .sort((a, b) => a.position - b.position)
    .slice(0, MAX_CLAIMS)
    .map((entry) => entry.claim);
}
