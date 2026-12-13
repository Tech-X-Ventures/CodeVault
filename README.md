# CodeVault

Save, search, run and revise code snippets — free, offline, no login.

CodeVault is product #4 from [Tech-X-Ventures](https://tech-x-ventures.github.io/Tech-X-Ventures/). Your snippets stay in your browser (localStorage). There is no account, no cloud sync and no AI in V1.

**Live:** https://tech-x-ventures.github.io/CodeVault/

## What it does

- Save snippets with title, language, code, description, tags and notes
- Languages: Python, JavaScript, HTML/CSS, C, C++, Java
- Search inside titles, descriptions, tags and code — with regex search
- Collections: Python, Web Dev, Exam Codes, Projects — add your own
- Copy, edit, delete, duplicate, favourite and pin snippets
- Run JavaScript snippets in the browser and see the output
- Multi-file snippets, line comments and per-snippet notes
- Command palette — press `Ctrl+K` to search or jump to an action
- Boilerplate templates for Python, JavaScript, HTML and C
- Flashcards and practice mode, built from your own snippets
- Revision reminders, streaks and badges
- Stats: total snippets, top language, favourites, lines saved
- JSON backup — export and import your whole vault
- Bulk import by dragging code files onto the page
- Local PIN lock for private snippets (local only, not encryption)
- Snippet-to-image export and print / PDF export
- PWA — install it and use it offline

## Use it

1. Open the live site above.
2. Click **New Snippet**, paste your code and save it.
3. Search with the top search bar, or press `Ctrl+K`.
4. Use **Export backup (JSON)** in Data & settings to keep a copy of your vault.

No build step and no server. Open `index.html` directly, or serve the folder with any static server:

```bash
python3 -m http.server 8321
# open http://127.0.0.1:8321/
```

## Files

- `index.html` — app shell
- `styles.css` — design system
- `script.js` — all app logic
- `manifest.json` — PWA manifest
- `sw.js` — offline service worker
- `og.png` — link preview image
- `sitemap.xml`, `robots.txt` — search / preview metadata

## Privacy

Everything is stored in your browser's localStorage. Nothing is uploaded anywhere. Clearing your browser data deletes your snippets — keep a JSON backup.

## Version

- V1.0.0 — free, offline, no login.
- V2 (planned, not built): login + cloud sync, team workspaces, AI assistant, template marketplace.

## About

Built by Tech-X-Ventures — a digital-only AI & tech organisation.
