# Saish Tiwari — Portfolio

Personal portfolio website for Saish Tiwari (Software Engineer · Product & Full-Lifecycle Delivery).

- **Live site:** https://saishtiwari.github.io/
- **Stack:** Semantic HTML5, modern CSS (12-column editorial grid, light/dark themes, self-hosted `Space Grotesk` & `Inter`), zero-dependency vanilla JS, GitHub Actions CI/CD.

## Local preview

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173/`.

## CI/CD Pipeline

Every pull request and push to `main` triggers `.github/workflows/deploy.yml`:
1. **Validate (`validate`)**: Verifies all required files, every local asset reference in `index.html`, `styles.css`, and `script.js`, and runs `node --check script.js`.
2. **Deploy (`deploy`)**: Publishes the verified static bundle to GitHub Pages automatically on pushes to `main` (and supports manual triggers via `workflow_dispatch`).

## Adding a Custom Domain (Optional)

1. Point your domain's DNS (e.g., `saishtiwari.dev`) to GitHub Pages (`A` records or `CNAME` to `saishtiwari.github.io`).
2. Set the custom domain in **Repository Settings → Pages** and enable **Enforce HTTPS**.
3. Update `og:url`, `og:image`, and `twitter:image` in `index.html` to match your custom domain.
