export const VERDICTS = ["supported", "mixed", "contradicted", "insufficient"] as const;
export type Verdict = (typeof VERDICTS)[number];

// What any AI provider gives us.
export interface ExtractedClaim {
  claim: string;
  originalSentence: string;
  verdict: Verdict;
  summary: string;
  explanation: string;
}

// What we send to the apps.
export interface Claim extends ExtractedClaim {
  id: string;
}

// What any AI provider returns for one article.
export interface Extraction {
  claims: ExtractedClaim[];
  hasOpinions: boolean;
}

// Any AI provider must offer this, so Gemini can be swapped out.
export interface ClaimExtractor {
  extractClaims(text: string): Promise<Extraction>;
}
