# SkyRes

Version 5 of the multicuisine restaurant design: Vite, Tailwind CSS v4, GSAP and Lenis. English and Arabic.

    npm install
    npm run dev       # local preview
    npm run build     # static site in dist/

## Before going live

- Number for WhatsApp orders: `WHATSAPP_NUMBER` in `src/data.js`.
- Address, hours and phone: `g1`, `g2`, `g3` in `src/data.js` (both languages) and the footer in `index.html`.
- Dishes and prices are samples: `src/data.js`. Food pictures are AI-generated: `public/img/`.

## Deploy to GitHub Pages

`.github/workflows/deploy.yml` builds and publishes on every push to `main`.
Once, in the repository: Settings → Pages → Build and deployment → Source: **GitHub Actions**.
