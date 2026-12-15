# Blown Away AC & Heating – website

- **Edit the site:** https://app.pagescms.org → sign in with GitHub → open this repository.
- **Pages:** `site/` (HTML, style.css, site.js, img/). Uploaded photos go to `site/img/uploads/`.
- **Editable content:** `content/*.json` (prices, answers, projects, reviews, team, photos).
- **Build:** Cloudflare Pages runs `node build.js` and publishes the `dist` folder.

## Inbox (database)
- Form entries (bookings, questions, newsletter) are saved in Cloudflare D1 and still open WhatsApp.
- View them at `/admin` with the admin password.
- Cloudflare setup (once): D1 database bound as `DB`, and a secret `ADMIN_PASSWORD` (Pages project → Settings).
- Code: `functions/api/submit.js`, `functions/api/admin/entries.js`, `lib/db.js`, `site/admin/index.html`.
