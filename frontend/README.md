# Thai Hate Speech Classifier — Frontend

Next.js 14 (App Router) frontend for the RAG-based Thai hate speech classifier.

---

## Prerequisites

- Node.js 18+
- Backend running on `http://localhost:8000` (see backend README)

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.local.example .env.local
# Edit .env.local if your backend runs on a different URL

# 3. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## How the proxy works

The browser **never calls the FastAPI backend directly**.  
All requests go through Next.js API routes which proxy to the backend:

```
Browser → /api/classify  →  Next.js route  →  localhost:8000/classify
Browser → /api/feedback  →  Next.js route  →  localhost:8000/feedback
Browser → /api/health    →  Next.js route  →  localhost:8000/health
```

This means:
- No CORS issues
- The backend URL stays server-side only
- Works locally and on Vercel without changes

---

## Deploy to Vercel

```bash
# 1. Push this folder to a GitHub repo
# 2. Import the repo in vercel.com
# 3. Add environment variable in Vercel dashboard:
#    BACKEND_URL = <your backend public URL>
# 4. Deploy
```

> **Note**: Vercel is serverless — it can proxy to a backend, but the backend
> itself must be publicly reachable (e.g., a cloud VM, ngrok tunnel, or Railway).
> For a demo, `ngrok http 8000` is the easiest option.

---

## Project structure

```
.
├── app/
│   ├── globals.css         Base styles + grain texture
│   ├── layout.tsx          Root layout, Google Fonts (Fraunces, DM Sans, JetBrains Mono)
│   ├── page.tsx            Main classifier UI (all state lives here)
│   └── api/
│       ├── classify/       Proxy → POST /classify
│       ├── feedback/       Proxy → POST /feedback
│       └── health/         Proxy → GET  /health
├── components/
│   ├── ResultCard.tsx      Animated result with feedback buttons
│   ├── ExamplesAccordion.tsx  Collapsible retrieved few-shot examples
│   └── HistoryPanel.tsx    Session classification history (last 10)
└── lib/
    ├── types.ts            Shared TypeScript interfaces
    ├── i18n.ts             EN / TH bilingual strings
    └── quota.ts            Client-side daily quota tracker (localStorage)
```

---

## Features

| Feature | Detail |
|---|---|
| Bilingual UI | EN / TH toggle, all strings translated |
| Quota tracking | 10/day client-side (localStorage) + server-side (slowapi IP rate limit) |
| Result display | Color-coded card — red for HATE, green for NON-HATE, animated slide-up |
| Feedback | 👍 / 👎 buttons send to `/feedback` endpoint, fire-and-forget |
| Retrieved examples | Collapsible accordion showing the 3 few-shot pairs used by the LLM |
| Session history | Last 10 classifications persisted in localStorage |
| Health indicator | Pulsing dot — polls `/health` on mount |
| Keyboard shortcut | `Ctrl+Enter` / `⌘+Enter` to classify |
