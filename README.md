# CodeVault
[![Live Demo](https://img.shields.io/badge/Live_Demo-22c55e?style=flat-square&logo=githubpages&logoColor=white)](https://tech-x-ventures.github.io/CodeVault/)
[![Version](https://img.shields.io/badge/Version-v1.0.0-blue?style=flat-square)](https://tech-x-ventures.github.io/CodeVault/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](https://opensource.org/licenses/MIT)
[![No Login](https://img.shields.io/badge/No_Login-111111?style=flat-square)](https://tech-x-ventures.github.io/CodeVault/)

A responsive, browser-based developer snippet vault built with plain HTML, CSS, and JavaScript. It has no build step, no package dependencies, and no backend.

## New here? Start here


New to CodeVault? Work through the onboarding checklist in the app: save your first snippet, search it, favourite one, run a JavaScript snippet, and export your data as JSON.


## Features


- Save snippets with a title, language, code, description, tags, notes and line comments.
- Languages: Python, JavaScript, HTML/CSS, C, C++, Java.
- Search inside titles, descriptions, tags and code, with regex search.
- Collections: Python, Web Dev, Exam Codes, Projects — add your own.
- Copy, edit, delete, duplicate, favourite and pin snippets.
- Run JavaScript snippets in the browser and see the output.
- Multi-file snippets and boilerplate templates for Python, JavaScript, HTML and C.
- Flashcards and practice mode, built from your own snippets.
- Revision reminders, streaks and badges.
- Stats: total snippets, top language, favourites and lines saved.
- JSON backup export and import.
- Bulk import by dragging code files onto the page.
- Local PIN lock for private snippets (local only, not encryption).
- Snippet-to-image export and print / PDF export.
- Install as an app — manifest + service worker, so it works offline.


## Run locally


1. Download or clone this repository.
2. Open `index.html` in a recent version of Chrome, Edge, Firefox, or Safari.


For the service worker and PWA install, serve the folder instead of opening the file directly:

```
python3 -m http.server 8321
```

Then open `http://127.0.0.1:8321/` in your browser.


## Data and limitations


- Snippets, collections, settings and the PIN are stored in the browser's `localStorage` on the current device and browser profile.
- There is no server, user authentication, or cloud sync. Browser-local data is not protected as private account data.
- The PIN lock only hides code on this device. It is not encryption, and there is no password recovery.
- The in-browser runner only runs JavaScript. Other languages are saved and highlighted, not executed.
- There is no AI in this version. Code is not sent anywhere.


## Manual smoke test


There are no automated tests yet. Before merging a change, run through this list:

| Run | Expect | Check |
| --- | --- | --- |
| Open `index.html` with DevTools open | App renders with 5 starter snippets; stats show 5 Snippets | No red errors in the Console |
| Search `numpy` | 1 snippet is shown | No `NaN` or empty list |
| Click **New Snippet**, save a JavaScript snippet with `console.log(2+3)`, then click **Run** | Output shows `5` | Stats update to 6 Snippets |
| Click **Export backup (JSON)**, then **Import backup** with the same file | Snippet count doubles | No uncaught errors |
| DevTools → Network → Offline, then reload | Page still renders from localStorage | No uncaught errors |


## Project files


- `index.html`: app structure.
- `styles.css`: layout and styling.
- `script.js`: interactions and local persistence.
- `manifest.json`: PWA manifest.
- `sw.js`: offline service worker.
- `og.png`: link preview image.
- `sitemap.xml`, `robots.txt`: search and preview metadata.


## Roadmap


- Login + cloud sync, so snippets follow you across devices.
- Team workspaces and shared snippets.
- AI assistant: explain a snippet, convert it to another language, review code.
- Template marketplace and VS Code extension.
- Split `script.js` into ES modules.


## **MIT License**


Copyright (c) 2026 CodeVault contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
