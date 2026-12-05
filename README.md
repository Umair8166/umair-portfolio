# Umair Younas — Portfolio

**Live Site:** [umairyounas.vercel.app](https://umairyounas.vercel.app/)

Personal engineering portfolio for **Umair Younas**, Full-Stack Software Engineer, built with **Astro 4**, **React 18 Islands**, and **Tailwind CSS** using a restrained dark/light **Systems Telemetry** design system.

## Key Engineering Highlights
- **Static-First Architecture & SEO/AIEO:** Pure static HTML generated at build time (`output: 'static'`), automated `sitemap-index.xml` (`@astrojs/sitemap`), linked Schema.org JSON-LD `@graph`, `robots.txt`, and an AI-readable `/llms.txt` profile.
- **Interactive Engineering UX:**
  - Above-the-fold Bento overview with live PKT clock (`Asia/Karachi`) and Enterprise Integration Topology
  - Flagship Production Systems with live **`[ UI | Architecture ]`** switches, multi-screen gallery steppers, and keyboard/touch lightbox
  - Interactive 2×2 Technical Stack matrix that cross-filters both Flagship systems and Additional Production Builds
  - Global **`Ctrl+K` Command Palette**, accessible WCAG 2.1 skip-link & keyboard focus management, and zero-FOUC **Dark / Light Theme Toggle**
  - Searchable 17-project Engineering Archive (`/archive`)
- **Content-Driven:** Reads flagship and archive project markdown entries directly from `content/featured/` and `content/projects/`.

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Preview

```bash
npm run build
npm run preview
```

## License & Usage
- **Source Code:** Licensed under the [MIT License](./LICENSE).
- **Personal Content & Media:** All personal biographical copy (`src/data/profile.js`, `content/`), resume PDF (`public/resume.pdf`), portrait photography (`src/assets/profile.png`, `public/avatar.webp`, `public/og.png`), and client project screenshots (`content/featured/*/*.png`) are **All Rights Reserved** and may not be reused without permission.

## Contact
- Portfolio: [umairyounas.vercel.app](https://umairyounas.vercel.app/)
- Email: `umairyounas986@gmail.com`
- GitHub: [github.com/Umair8166](https://github.com/Umair8166)
- LinkedIn: [linkedin.com/in/umair-uy8166](https://www.linkedin.com/in/umair-uy8166/)
