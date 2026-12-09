# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Gemini features

Ranking and initial card generation use the Google Gen AI SDK and validate
input and structured responses with Zod 4. Set `GEMINI_API_KEY` or
`GOOGLE_API_KEY` in the server environment. The default model is
`gemini-3.6-flash`. Set `GEMINI_MODEL` to use another compatible model.

Run the AI tests with `node --test scripts/ranking-input.test.mjs scripts/gemini.test.mjs`.
