# team-project

## Run locally

The landing page's photo-to-pattern feature sends the selected image to the server-side Claude API. To enable it locally:

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set `ANTHROPIC_API_KEY` to an API key from the Anthropic Console.
3. Start the app with `npm run dev`.

Set the same `ANTHROPIC_API_KEY` in your deployment provider's server environment to enable photo analysis in production. Keep it server-side; do not use a `NEXT_PUBLIC_` variable. Without the key, image selection and preview still work, but AI analysis returns a setup message.
