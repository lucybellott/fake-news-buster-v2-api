import { randomUUID } from "node:crypto";
import type { Claim } from "../types/claim.js";
import { ApiError } from "../errors/ApiError.js";

const MAX_CLAIMS = 20;
const MAX_CLAIM_LENGTH = 500;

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
    const { claim, originalSentence } = (item ?? {}) as Record<string, unknown>;
    if (typeof claim !== "string" || typeof originalSentence !== "string") continue;
    if (!claim.trim() || !originalSentence.trim() || claim.length > MAX_CLAIM_LENGTH) continue;

    const match = findInArticle(article, originalSentence);
    if (!match) continue;

    found.push({
      position: match.index,
      // match[0] is the article's own wording, not the AI's copy of it.
      claim: { id: randomUUID(), claim: claim.trim(), originalSentence: match[0] },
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
