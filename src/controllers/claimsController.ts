import type { RequestHandler } from "express";
import { ApiError } from "../errors/ApiError.js";
import { geminiClaimExtractor } from "../services/geminiClaimExtractor.js";
import { validateClaims } from "../services/validateClaims.js";
import type { ClaimExtractor } from "../types/claim.js";

const MAX_TEXT_LENGTH = 20_000;
const extractor: ClaimExtractor = geminiClaimExtractor;

export const extractClaims: RequestHandler = async (req, res) => {
  const text: unknown = req.body?.text;

  if (typeof text !== "string" || text.trim() === "") {
    throw new ApiError(400, "invalid_request", "`text` must be a non-empty string");
  }
  if (text.length > MAX_TEXT_LENGTH) {
    throw new ApiError(400, "text_too_long", `\`text\` must be at most ${MAX_TEXT_LENGTH} characters`);
  }

  const { claims, hasOpinions } = await extractor.extractClaims(text);
  res.json({ claims: validateClaims(text, claims), hasOpinions });
};
