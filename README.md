# fake-news-buster-v2-api
REST API for an AI-powered fact-checking application

## Getting started

Requires Node.js 26 (the version this was developed and tested with).

```
npm install
npm run dev      # development, auto-restarts on save
npm run build    # compile TypeScript to dist/
npm start        # run the compiled build
```

Claim extraction needs a Gemini API key from Google AI Studio. Copy `.env.example` to `.env`, add your key, and restart the server. On the free tier, use public articles only: Google may use and review what you send.

Check it's running:

```
curl http://localhost:3000/health
```

## Extracting claims

`POST /claims/extract` takes a JSON body with a `text` string of up to 20,000 characters. It returns `{"claims": [{"id", "claim", "originalSentence", "verdict", "summary", "explanation"}], "hasOpinions"}`. Errors return `{"error", "code"}`.

`hasOpinions` is `true` when the text contains any personal opinion. Opinions are not checked or returned.

`summary` is one short sentence for a card. `explanation` is two to four sentences with the reasoning.

`verdict` is `supported`, `mixed`, `contradicted` or `insufficient`. For now it is the AI model's own judgment: no search is done and no sources are checked, so it can be wrong or out of date.

```
curl -i http://localhost:3000/claims/extract \
  -H "Content-Type: application/json" \
  -d '{"text": "The Eiffel Tower is in Paris."}'
```
