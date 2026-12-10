import express from "express";
import { handleError, handleNotFound } from "./middleware/errorHandler.js";
import { claimsRoutes } from "./routes/claimsRoutes.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/claims", claimsRoutes);

// These two must come after all routes.
app.use(handleNotFound);
app.use(handleError);

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
