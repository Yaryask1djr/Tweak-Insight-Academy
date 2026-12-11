# Tweak Insights Academy — Production Deployment Checklist

1. **Connect Form Backend & Welcome Email (One-Time Setup):**
   - Follow `backend/SETUP_FORM_BACKEND.md` and paste your deployed Google Apps Script Web App URL into `TIA_CONFIG.formEndpoint` inside `js/data.js`.
2. **Add Official Social Profile Links:**
   - Paste verified URLs into `TIA_CONFIG.socialLinks` inside `js/data.js`.
3. **Upload Clean Production Files:**
   - **Vercel:** `.vercelignore` automatically excludes duplicate root `.webp` files (`Tweak Insights Academy logo.webp`, `Tweak Insights Academy bod.webp`), `tests/`, `backend/`, `scripts/`, and markdown docs.
   - **cPanel / Netlify / GitHub Pages:** Run `node scripts/build-dist.mjs` and upload the contents of `dist/` (which contains only the clean HTML, CSS, JS, `assets/`, `robots.txt`, and `vercel.json`).
4. **Update Canonical `og:image` Once Domain Is Live (Optional):**
   - Replace `assets/images/tia-og-banner.png` in `<meta property="og:image">` with your full `https://yourdomain.com/assets/images/tia-og-banner.png` URL so every social crawler resolves it cleanly.
