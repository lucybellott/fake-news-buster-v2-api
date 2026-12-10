import express from "express";

const app = express();
const PORT = 3000;
const MAX_TEXT_LENGTH = 20_000;

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/claims/extract", (req, res) => {
  const text: unknown = req.body?.text;

  if (typeof text !== "string" || text.trim() === "") {
    res.status(400).json({ error: "`text` must be a non-empty string" });
    return;
  }
  if (text.length > MAX_TEXT_LENGTH) {
    res.status(400).json({ error: `\`text\` must be at most ${MAX_TEXT_LENGTH} characters` });
    return;
  }

  res.status(501).json({ error: "Claim extraction is not implemented yet" });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
