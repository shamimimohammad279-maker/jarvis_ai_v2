# J.A.R.V.I.S. — Cinematic Holographic Web Assistant

A bilingual Persian/English web assistant UI with a cinematic holographic dashboard.

## Features
- Responsive dashboard with holographic core visualization.
- Persian RTL and English LTR interface toggle.
- AI chat backend using the OpenAI API (server-side key; never expose it in the browser).
- Browser speech recognition where supported (Chrome/Edge typically); speech synthesis for assistant responses.
- Persistent local tasks and notes using browser localStorage.
- Local command handlers: tell time, create a task, open a web search, open notes, and start a five-minute timer.
- Health endpoint reports whether the AI key is configured.

## Requirements
- Node.js 18+
- An OpenAI API key for live AI chat (optional for local dashboard/tasks/notes/browser commands).

## Run locally
```bash
npm install
cp .env.example .env
# Add your key to OPENAI_API_KEY in .env
npm run dev
```
Open http://localhost:5173. The API server runs on port 8787.

For production:
```bash
npm run build
npm start
```
Then open http://localhost:8787. The Express server serves the built `dist/` app and the `/api/*` endpoints from one origin.

## Security and limitations
- Keep `.env` private and do not commit API keys.
- Tasks and notes are stored in the current browser profile, not synced to a cloud account.
- Speech recognition availability depends on browser, language pack, permissions, and HTTPS/localhost.
- Browser actions are deliberately allowlisted and limited to opening a user-requested Google search; no arbitrary shell, filesystem, or device-control access is provided.
- This is a runnable starter product, not a fully autonomous operating-system agent. Real device control, user accounts, cloud sync, calendar/email integrations, and production authentication require additional infrastructure and explicit permissions.

## Figma
A Figma Design file was created for the project. The connected Figma Starter plan reached its MCP authoring call limit during this run, so the editable screen could not be populated from this session.
