# EduPath – scholarship & learning hub

Open `index.html` (double-click) or host the folder on any static host (GitHub Pages, Netlify, school server).
No build step. HTML + CSS + JavaScript only. Data lives in the browser's local storage.

## Pages
index · scholarships · scholarship (details) · guidance · resources · about · contact · account · admin · privacy · terms

## Demo accounts (turn off `demoMode` in js/config.js before a real launch)
- Learner: learner@edupath.demo / Learner#2026  (pre-filled with saved items, reminders, tracker)
- Admin:   admin@edupath.demo   / Admin#2026

## Before presenting / publishing
1. js/config.js – add real email, WhatsApp number, Facebook and Instagram links; set `creator`.
2. Admin → Scholarships: open each official link, confirm dates, tick "verified". Dates marked "sample" are placeholders.
3. Admin → Tools → "Refresh sample dates" before a demo so Open / Upcoming / Closed statuses look right.

## Files
css/style.css (design system) · js/config.js · js/data.js (starter data) · js/app.js (storage, accounts, header/footer) · one JS file per page · sw.js + manifest (installable, works offline)
# EduPath
