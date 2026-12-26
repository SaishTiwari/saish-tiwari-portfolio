# Saish Tiwari — Portfolio

Personal portfolio website for Saish Tiwari (Software Engineer · Product & Full-Lifecycle Delivery).

- **Live site:** https://saishtiwari.com.np/ (Vercel mirror: https://saish-tiwari-portfolio.vercel.app/)
- **Repository:** https://github.com/SaishTiwari/saish-tiwari-portfolio
- **Stack:** Semantic HTML5, modern CSS (12-column editorial grid, light/dark themes, self-hosted `Space Grotesk` & `Inter`), zero-dependency vanilla JS, Vercel hosting + GitHub Actions CI.

## Local preview

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173/`.

## CI/CD Pipeline

1. **Automatic Vercel Deployments (Git Integration):**
   - Every push to `main` automatically builds and deploys to production at `https://saish-tiwari-portfolio.vercel.app/`.
   - Every pull request automatically generates an isolated preview URL.
2. **GitHub Actions Validation (`.github/workflows/deploy.yml`):**
   - Runs automatically on every push and PR to `main` to validate JavaScript syntax (`node --check script.js`) and verify all local HTML/CSS/JS asset references, `assets/saish-tiwari-resume.pdf`, and `assets/social-preview.jpg`.

## Adding a Custom Domain (Optional)

1. In Vercel Project Settings → Domains, add your custom domain (e.g., `saishtiwari.dev`).
2. Update `og:url`, `og:image`, and `twitter:image` in `index.html` and push to `main` — Vercel will redeploy automatically.
