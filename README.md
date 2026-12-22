# Uran

> **Continuing the CLO studio work?** Read [START-HERE.md](START-HERE.md): it holds the plan and the prompt to start a session.

Uran turns a T-shirt photo into a made-to-measure sewing pattern. A vision model identifies the tee style; Uran's drafting engine generates the pattern pieces, which can be printed as a tiled PDF from the studio.

## Local setup

1. `npm install`, then `npm run dev` (http://localhost:3000; the app is at `/studio`).
2. Copy the key names from `.env.example` into `.env.local` and fill in what you have. Nothing is required locally: without
   Clerk's key a development server lets everyone in, and without `DATABASE_URL` it uses an embedded Postgres.

Photo reading asks the first reader that is set up, in this order: Claude (`ANTHROPIC_API_KEY`), Gemini's free tier
(`GEMINI_API_KEY`), Groq's free plan (`GROQ_API_KEY`), then a local [Ollama](https://ollama.com/download) vision model
(`ollama pull qwen3-vl:4b-instruct`, the default; set `OLLAMA_VISION_MODEL` for another). The model only picks style choices;
the garment's colours and lengths are measured from the photo's pixels in the browser, and the pattern is drafted by Uran's code.

## Checks

`npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. CI (`.github/workflows/ci.yml`) runs all of them except
the engine's heavy drape tests (`tests/body`, `tests/pattern`, `tests/garment`, `tests/cloth`, `tests/drape`), which run
locally through `scripts/heavy.sh`.

## Database

The admin dashboard (`/admin`) and the two onboarding questions are kept in Postgres. Locally nothing has to be set up: `npm run dev` keeps an embedded Postgres (PGlite) in `.data/` (not in git). A deployment needs `DATABASE_URL`, the connection string of any Postgres (Neon, Supabase, …); the tables are made on the first connection. Without it the site works as usual, nothing is counted and nobody is asked the questions.

## Deployment

Set in the host's server environment: Clerk's two keys (required: without them a production server refuses the studio),
`DATABASE_URL` (a pooled connection string), one or more photo reader keys, and `NEXT_PUBLIC_SITE_URL`. If Ollama is used,
keep its endpoint private: the browser only talks to Uran's Next.js route.

Limits to know before going live: request limits, the day's cap on photo reads and the drape cache are kept in each server
instance's memory, so on a serverless host they hold per instance, not across the site. Set a spending limit with each paid
vision provider as well. See `docs/production-review.md`.
