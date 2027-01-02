# CodeVault
**Live link** - https://tech-x-ventures.github.io/CodeVault/

A responsive, browser-based developer snippet vault built with plain HTML, CSS, and JavaScript. It has no build step and no package dependencies. Current version: v1.0.14.

## New here? Start here


New to CodeVault? Work through the onboarding checklist in the app: optionally sign in with Google, GitHub or an email code (a phone number is required for an account; guest use needs none), save your first snippet, search it, favourite one, run a JavaScript snippet, and export your data as JSON. Guest use needs no account and keeps every feature.


## Features


- Save snippets with a title, language, code, description, tags, notes and line comments.
- Languages: Python, JavaScript, HTML/CSS, C, C++, Java.
- Search inside titles, descriptions, tags and code, with regex search.
- Collections: Python, Web Dev, Exam Codes, Projects — add your own.
- Copy, edit, delete, duplicate, favourite and pin snippets.
- Run JavaScript snippets in the browser and see the output. Snippets run inside a sandboxed frame with no access to this page or your saved data, and stop after 3 seconds.
- Multi-file snippets and boilerplate templates for Python, JavaScript, HTML and C.
- Flashcards and practice mode, built from your own snippets.
- Revision reminders, streaks and badges.
- Stats: total snippets, top language, favourites and lines saved.
- JSON backup export and import.
- Bulk import by dragging code files onto the page.
- Local PIN lock for private snippets. The PIN is stored only as a salted SHA-256 hash (local only, not encryption — locked code itself is not encrypted).
- Snippet-to-image export and print / PDF export.
- Install as an app — manifest + service worker, so it works offline.
- Optional sign-in with Google, GitHub or a 6-digit email code, so snippets sync to your account across devices. GitHub sign-in is login only: it confirms who you are, never asks for access to your repositories, and CodeVault never sees your GitHub password. You can revoke GitHub sign-in access at any time in your GitHub account settings. A phone number is required for an account; guest use needs no phone number. One Tech-X-Ventures account works in PrepPilot, Pocket, Family Health, CodeVault and DevDeck.


## Run locally


1. Download or clone this repository.
2. Open `index.html` in a recent version of Chrome, Edge, Firefox, or Safari.


For the service worker and PWA install, serve the folder instead of opening the file directly:

```
python3 -m http.server 8321
```

Then open `http://127.0.0.1:8321/` in your browser.


## Accounts, data and limitations


- Signing in is optional. As a guest, your snippets, collections and settings stay on this device and no phone number is needed. A phone number is required for an account: it is checked before an email code is sent, and after Google or GitHub sign-in you add one if your account does not have one saved yet. When you sign in, your snippets sync to your account and are restored when you sign in again.
- GitHub sign-in is login only. CodeVault never sees your GitHub password, does not ask for access to your repositories, and you can revoke that sign-in access at any time in your GitHub account settings.
- A new account starts with its own private vault: snippets saved as a guest on this device move into your account on first sign-in, and a previous account's snippets on a shared device are never shown to, or added to, a different account.
- The PIN itself is never stored — only a salted SHA-256 hash of it. The PIN lock only hides code on this device, never syncs, and locked snippets are **not encrypted**. There is no PIN recovery.
- Backups are password-encrypted by default. A plain (unencrypted) backup includes the full code of locked snippets in readable form, so keep plain backup files private. If you forget an encrypted backup's password, it cannot be opened or recovered.
- JavaScript, Python and HTML/CSS run or preview inside sandboxed frames that cannot access this page's data. Other languages are saved and highlighted, not executed.
- There is no AI in this version.
- To delete your account and its synced data, email **TechXventures@outlook.com** from your account email address.


## Manual smoke test


Automated tests cover Google, GitHub and required-phone sign-in (`node --test tests/*.test.mjs`). Before merging a change, also run through this list:

| Run | Expect | Check |
| --- | --- | --- |
| Open `index.html` with DevTools open | App renders with 5 starter snippets; stats show 5 Snippets | No red errors in the Console |
| Search `numpy` | 1 snippet is shown | No `NaN` or empty list |
| Click **New Snippet**, save a JavaScript snippet with `console.log(2+3)`, then click **Run** | Output shows `5` | Stats update to 6 Snippets |
| Click **Export backup (JSON)**, confirm the unencrypted-backup warning, then **Import backup** with the same file | Snippet count doubles | No uncaught errors |
| Set a PIN in **Data & settings**, lock a snippet, reload | PIN field is empty (never prefilled); locked code stays hidden until the correct PIN is entered | Wrong PIN shows an error |
| DevTools → Network → Offline, then reload | Page still renders with your snippets | No uncaught errors |
| Sign in, choose **Continue with Google**, complete Google sign-in | You return to CodeVault signed in with your Google name and email; if your account has no phone number saved, you add one before entering, then your snippets sync to your account | No red errors in the Console |
| Sign in, choose **Continue with GitHub**, complete GitHub sign-in | You return to CodeVault signed in with your GitHub profile name and email; GitHub asks only to confirm who you are (no repository access); if your account has no phone number saved, you add one before entering, then your snippets sync to your account | No red errors in the Console |
| Sign out, then sign in with a different account | The new account starts with its own vault; the previous account's snippets are not shown | No red errors in the Console |


## Project files


- `index.html`: app structure, including the Help & FAQ section.
- `styles.css`: layout and styling.
- `script.js`: interactions and saved data.
- `auth-v4.js`, `auth-ui-v4.js`, `auth-init-v4.js`, `auth-v4.css`: Google, GitHub (login only) and email-code sign-in (a phone number is required for an account), account sync and the login screen.
- `manifest.json`: PWA manifest.
- `sw.js`: offline service worker.
- `og.png`: link preview image.
- `sitemap.xml`, `robots.txt`: search and preview metadata.
- `SECURITY.md`: how to report a security issue.


## Roadmap


- Team workspaces and shared snippets.
- AI assistant: explain a snippet, convert it to another language, review code.
- Template marketplace and VS Code extension.
- Split `script.js` into ES modules.


## **MIT License**


Copyright (c) 2026-2027 Tech-X-Ventures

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

The Tech-X-Ventures name, logo, branding and product content are not covered by the MIT License. All rights reserved.

