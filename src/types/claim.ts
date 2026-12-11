export const VERDICTS = ["supported", "mixed", "contradicted", "insufficient"] as const;
export type Verdict = (typeof VERDICTS)[number];

// What any AI provider gives us.
export interface ExtractedClaim {
  claim: string;
  originalSentence: string;
  verdict: Verdict;
  explanation: string;
}

// What we send to the apps.
export interface Claim extends ExtractedClaim {
  id: string;
}

// Any AI provider must offer this, so Gemini can be swapped out.
export interface ClaimExtractor {
  extractClaims(text: string): Promise<ExtractedClaim[]>;
}
