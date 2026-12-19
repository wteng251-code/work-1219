# Portfolio & Blog (Flask + Static Frontend)

A lightweight portfolio and blog website built with a static frontend (`public/`), JSON content files (`data/`), and a Flask serverless API (`api/index.py`), ready for GitHub and Vercel deployment.

## Structure

- `public/` — Static HTML, CSS, and JavaScript (dark/light theme, tag filtering, post reader modal)
- `data/` — JSON data (`projects.json`, `posts.json`)
- `api/index.py` — Flask API endpoints
- `vercel.json` — Rewrites `/api/*` requests to `api/index.py`

## Endpoints

- `GET /` — Static frontend (`public/index.html` in local dev)
- `GET /api/health` — Health check (`{"status": "ok"}`)
- `GET /api/projects` — Portfolio projects from `data/projects.json`
- `GET /api/posts` — Blog posts from `data/posts.json`
- `GET /api/posts/<slug>` — Single blog post by slug

## Local Development

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
flask --app api/index run --debug
```
