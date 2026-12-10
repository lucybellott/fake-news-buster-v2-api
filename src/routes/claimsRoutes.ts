import { Router } from "express";
import { extractClaims } from "../controllers/claimsController.js";

// Everything here starts with /claims (see index.ts).
export const claimsRoutes = Router();

claimsRoutes.post("/extract", extractClaims);
