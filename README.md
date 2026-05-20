# PyLearn — Python Learning Platform

A personal Python learning platform built with **Django**, **Pyodide**, and deployed to **Cloudflare Pages** via GitHub Actions.

## Features

- 📖 **Markdown-rendered lessons** — chapters stored as structured Markdown files
- 🖥️ **In-browser Python REPL** — powered by Pyodide (Python running in WebAssembly)
- 🧩 **Exercise runner** — JSON-defined exercises with automated test execution in the browser
- 📊 **Session-based progress tracking** — unlock exercises as you complete them

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Django |
| In-browser Python | Pyodide (via CDN) |
| Deployment | Cloudflare Pages |
| CI/CD | GitHub Actions |

## Project Structure

```
pylearn/
├── config/          # Django project settings
├── core/            # Base views, shared utilities
├── lessons/         # Chapter rendering
├── exercises/       # Exercise loading & routing
├── terminal/        # Pyodide REPL integration
├── progress/        # Session-based progress tracking
├── content/
│   └── chapters/    # Markdown chapters + exercise JSON
├── templates/       # HTML templates
├── static/          # CSS, JS, assets
└── requirements.txt
```

## Getting Started

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

## Content Structure

Each chapter lives in `content/chapters/<chapter-slug>/`:

```
11-classes-and-objects/
├── chapter.md        # Lesson content in Markdown
└── exercises/
    ├── easy_01.json
    ├── medium_01.json
    └── hard_01.json
```

## Deployment

Push to `main` → GitHub Actions runs `collectstatic` → deploys to Cloudflare Pages.
