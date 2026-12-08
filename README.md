# Uran

Uran turns a T-shirt photo into a made-to-measure sewing pattern. A vision model identifies the tee style; Uran's drafting engine generates the pattern pieces, which can be printed as a tiled PDF from the studio.

## Local setup

Photo analysis runs on a self-hosted Ollama vision model. It does not need an Anthropic API key.

1. Install [Ollama](https://ollama.com/download) 0.12.7 or newer.
2. Download the model: `ollama pull qwen3-vl:2b-instruct`.
3. Set `OLLAMA_BASE_URL` and `OLLAMA_VISION_MODEL` in `.env.local` using the values in `.env.example`.
4. Install app dependencies with `npm install`, then start the site with `npm run dev`.

The 2B model download is about 1.9 GB. The app defaults to `http://127.0.0.1:11434` and `qwen3-vl:2b-instruct`; change these for a different model or server.

## Deployment

Run Ollama with the selected vision model on a server reachable from the Next.js server, then set `OLLAMA_BASE_URL` and `OLLAMA_VISION_MODEL` in the deployment's server environment. Keep the Ollama endpoint private; the browser only talks to Uran's Next.js route.

The vision model is a pre-trained open-weight model hosted by Uran's backend. It reads the tee style into a small validated schema; Uran's own code drafts the actual pattern geometry. Training a dedicated garment model would require a labeled collection of garment photos paired with measured pattern specifications.
