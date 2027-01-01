# Chat FREEKIKO

Chat FREEKIKO is a personal AI assistant website with a responsive chat interface and an Express API.

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env`, then add an OpenAI API key.
3. Start the app:
   ```bash
   npm start
   ```
4. Open `http://localhost:3000`.

`OPENAI_MODEL` is optional and defaults to `gpt-4.1-mini`.

## Deploy to Vercel

The repository includes a Vercel serverless handler at `api/chat.js`. Add
`OPENAI_API_KEY` to the Vercel project's Environment Variables settings. Optionally
set `OPENAI_MODEL`; the deployment will not answer questions until the API key is
configured.
