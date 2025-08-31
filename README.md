# ChatGPT-Lite

A minimal ChatGPT-style React app with Markdown+code rendering and an offline SQLite (sql.js) database for chats.

## Quick start

```bash
cd chatgpt-lite
# 1) install deps
npm install

# 2) copy env
cp .env.example .env

# 3) start dev server
npm run dev
```

Set your backend endpoint in `.env`:

```
VITE_API_BASE_URL=http://localhost:8000
VITE_API_PATH=/api/chat
```

## Backend example (FastAPI)

See `server/app.py` for a stub you can run:

```bash
cd server
pip install -r requirements.txt
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```
