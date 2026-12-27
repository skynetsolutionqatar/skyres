# SkyRes

A one-page website for a multicuisine delivery kitchen: six cuisines, one order. Visitors flick through the dishes, stack their dinner on a plate and send the order on WhatsApp. English and Arabic.

Built with HTML, Tailwind CSS v4, GSAP and Lenis, bundled by Vite. No framework and no backend; the build is a static site.

## Features

- **Dish carousel:** drag, tap or use the arrows. The page colour and the large word change with the dish.
- **Stack your dinner:** tap or throw a dish onto the plate, tap it to take it off, drag the stack to wobble it.
- **WhatsApp ordering:** a running total in QAR and an order message written out for the customer.
- **Arabic:** one button switches text, currency and layout direction to right-to-left.
- **Motion:** Lenis smooth scrolling and GSAP scroll effects. Visitors who ask for reduced motion get the page without them.
- **Responsive:** phone, tablet and desktop.

## Getting started

Needs Node.js 22 or newer.

```bash
git clone https://github.com/skynetsolutionqatar/skyres.git
cd skyres
npm install
npm run dev
```

| Command | Does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |

## Project structure

```
index.html        Page markup
src/
  main.js         Start-up, language switch, order total
  data.js         Dishes, prices, all text, WhatsApp number
  hero.js         Dish carousel
  stack.js        Plate, stacking and throwing
  scroll.js       Lenis and scroll effects
  utils.js        Small shared helpers
  style.css       Colour and font tokens, custom styles
public/img/       Dish photos
.github/workflows/deploy.yml   GitHub Pages deployment
```

## Making it yours

| To change | Edit |
|---|---|
| WhatsApp number | `WHATSAPP_NUMBER` in `src/data.js`, digits only with country code (`974XXXXXXXX`) |
| Address, hours, phone | `g1`, `g2`, `g3` in `src/data.js`, in both `en` and `ar` |
| Dishes and prices | `DISHES` and each language's `dishes` list in `src/data.js`, in the same order |
| Dish photos | `public/img/<key>.webp`, transparent background |
| Colours and fonts | `@theme` in `src/style.css` |
| Page colour behind each dish | `bg` and `wd` in `DISHES` |

The dishes and prices are samples, and the food pictures are AI-generated. Replace them with the real menu and photos before going live. The page itself does not say they are samples.

The first view is written in English directly in `index.html` and replaced from `src/data.js` when the script loads, so change both if you edit that text.

## Deploying to GitHub Pages

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main`, or run **Deploy to GitHub Pages** from the **Actions** tab.

The site is then served at `https://skynetsolutionqatar.github.io/skyres/`. Asset paths are relative, so a custom domain works without changes.
