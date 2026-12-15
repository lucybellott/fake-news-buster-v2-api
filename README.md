# Fake News Buster 2.0: API

The backend for Fake News Buster, an app that helps people check what they read online. Paste in a post, a quote or a whole article, and it picks out the factual claims, gives each one a verdict with a short explanation, and sets personal opinions aside instead of judging them.

**Goal:** make verification accessible and transparent, and encourage critical thinking instead of telling people what to believe.

**Where it stands:** verdicts come from the Gemini model's own knowledge. There is no web search yet and no sources are cited, so a verdict can be wrong or out of date. Search-backed verdicts with real sources are the next big step.

**Links:** [iOS app](https://github.com/lucybellott/fake-news-buster-v2-ios) · [Figma designs](https://www.figma.com/design/zfaHxV2sSX2ugSCtJxAeb8) · [Product spec](SPEC.md)

## Roadmap

- [x] Extract factual claims from pasted text
- [x] Verdict and short explanation for each claim, from the Gemini model only (free tier, no web search, limited knowledge of recent events)
- [x] Flag personal opinions, which are not fact-checked
- [ ] Search-backed verdicts with real sources, using an API that can do Google search
- [ ] Article URL and screenshot input
- [x] On-device history in the iOS app (no server storage yet)
- [ ] Accounts and a database, so history is saved on the server
- [ ] iOS share extension

## How it works

```
text → validate request → Gemini extracts and assesses claims → validate response → JSON
```

1. The client sends text to `POST /claims/extract`.
2. The server checks the request: `text` must be a non-empty string of up to 20,000 characters.
3. One Gemini call returns the factual claims, each with the sentence it came from, a verdict, a short summary and a longer explanation, plus a flag for whether the text held any opinions. The model is asked for structured JSON.
4. The server validates that output before returning it. It keeps only well-formed claims whose sentence really appears in the text, replaces an unknown verdict with `insufficient`, and gives each claim an id.

## Engineering decisions

- **The AI provider is swappable.** The controller depends on a `ClaimExtractor` interface and Gemini is one implementation, so changing provider, or adding search, does not touch the routes.
- **Keys stay on the server.** The Gemini key lives in `.env`, which is never committed. Clients only know the API URL.
- **AI output is not trusted.** Every response is checked against the expected shape, and a claim is dropped if its sentence cannot be found in the original text.
- **Cautious about recent events.** The model gets today's date, and the prompt tells it to answer `insufficient` for recent or hard-to-verify events and never to invent details.
- **Layered code.** Routes, controllers, services, types, middleware and error handling are in separate folders, and errors share one `{error, code}` shape.

## API

`POST /claims/extract` takes `{"text": "..."}` and returns:

```json
{
  "claims": [
    {
      "id": "72f56233-ded0-484f-a042-900419fabbe8",
      "claim": "Honey never spoils if stored properly.",
      "originalSentence": "Honey never spoils if stored properly.",
      "verdict": "supported",
      "summary": "Honey's chemical makeup prevents spoilage indefinitely.",
      "explanation": "Honey has very low moisture content and high acidity, creating an inhospitable environment for bacteria and microorganisms. Archaeological discoveries of edible honey in ancient Egyptian tombs confirm its incredible longevity under proper conditions."
    }
  ],
  "hasOpinions": false
}
```

- `verdict` is `supported`, `mixed`, `contradicted` or `insufficient`. For now it is the AI model's own judgment.
- `summary` is one short sentence for a card. `explanation` is two to four sentences with the reasoning.
- `hasOpinions` is `true` when the text contains any personal opinion. Opinions are not checked or returned.
- Errors return `{"error", "code"}`. When the AI service is busy, the API returns `503` with the code `ai_busy`.

```
curl -i http://localhost:3000/claims/extract \
  -H "Content-Type: application/json" \
  -d '{"text": "The Eiffel Tower is in Paris."}'
```

`GET /health` checks that the server is running.

## Getting started

Requires Node.js 26 (the version this was developed and tested with).

```
npm install
npm run dev      # development, auto-restarts on save
npm run build    # compile TypeScript to dist/
npm start        # run the compiled build
```

Claim extraction needs a Gemini API key from Google AI Studio. Copy `.env.example` to `.env`, add your key, and restart the server. On the free tier, use public articles only: Google may use and review what you send.

## Tech

Node.js, Express and TypeScript, with Gemini as the AI provider.
