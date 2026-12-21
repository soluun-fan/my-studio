# Uran

> **Continuing the CLO studio work?** Read [START-HERE.md](START-HERE.md): it holds the plan and the prompt to start a session.

Uran turns a T-shirt photo into a made-to-measure sewing pattern. A vision model identifies the tee style; Uran's drafting engine generates the pattern pieces, which can be printed as a tiled PDF from the studio.

## Local setup

Photo analysis runs on a self-hosted Ollama vision model. It does not need an Anthropic API key.

1. Install [Ollama](https://ollama.com/download) 0.12.7 or newer.
2. Download the model: `ollama pull qwen3-vl:4b-instruct`.
3. Optional: set `OLLAMA_BASE_URL` and `OLLAMA_VISION_MODEL` in `.env.local` (key names in `.env.example`) for another server or model.
4. Install app dependencies with `npm install`, then start the site with `npm run dev`.

The 4B model download is about 3.3 GB and runs on a 16 GB Apple-silicon Mac. The app defaults to `http://127.0.0.1:11434` and `qwen3-vl:4b-instruct`. `qwen3-vl:8b-instruct` (6.2 GB) reads fabric and fit better if there is room; `qwen3-vl:2b-instruct` (1.9 GB) is often wrong about them. The garment's colours are measured from the photo's pixels in the browser, not by the model.

## Database

The admin dashboard (`/admin`) and the two onboarding questions are kept in Postgres. Locally nothing has to be set up: `npm run dev` keeps an embedded Postgres (PGlite) in `.data/` (not in git). A deployment needs `DATABASE_URL`, the connection string of any Postgres (Neon, Supabase, …); the tables are made on the first connection. Without it the site works as usual, nothing is counted and nobody is asked the questions.

## Deployment

Run Ollama with the selected vision model on a server reachable from the Next.js server, then set `OLLAMA_BASE_URL` and `OLLAMA_VISION_MODEL` in the deployment's server environment. Keep the Ollama endpoint private; the browser only talks to Uran's Next.js route.

The vision model is a pre-trained open-weight model hosted by Uran's backend. It reads the garment's cut, fabric and print into a small validated schema; Uran's own code drafts the actual pattern geometry. Training a dedicated garment model would require a labeled collection of garment photos paired with measured pattern specifications.
