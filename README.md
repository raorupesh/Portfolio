![Rupeshwar Rao — Backend & Full-Stack Engineer project preview](docs/branding/github-social-preview.png)

# Portfolio

**Live site: [rupeshwar.com](https://rupeshwar.com)**

Rupeshwar Rao's portfolio: a static [Astro](https://astro.build) site with interactive engineering case studies,
deployed as an assets-only Cloudflare Worker.

## Stack

- **Astro 7**, fully static. Pages ship no JavaScript except where a demo needs it.
- **Content collections** with Zod schemas: case studies are MDX, everything else is YAML.
- **React 19 islands** (`client:visible`) for the interactive demos only.
- **Tailwind CSS 4** with a token-only theme (`src/styles/global.css`). The default palette, type scale and radii are
  removed, so only design tokens exist as utilities. OKLCH colours, light and dark via `light-dark()`; every text pair
  meets WCAG AA. Case-study tints live in `src/styles/projects.css`.
- **Native cross-document view transitions** (`@view-transition`): project logos and titles morph between the home
  page and each case study. The theme toggle reveals the new theme as a circle. Both are disabled under reduced motion.
- **Astro Fonts API** (Geist, Geist Mono), self-hosted with preloading and metric-matched fallbacks.
- **Security**: Astro emits a per-page Content-Security-Policy with hashes for every inline script and style; no
  `unsafe-inline`. Other headers live in `public/_headers`.
- **SEO**: canonical URLs, Open Graph and Twitter images generated from source images, JSON-LD (`Person`,
  `SoftwareSourceCode`), sitemap and robots.txt.
- **Biome** for linting and formatting, `astro check` for types.

## Run locally

Requires Node.js 24.

```bash
npm install
npm run dev       # http://localhost:4321
```

| Command           | What it does                          |
| ----------------- | ------------------------------------- |
| `npm run dev`     | Dev server with hot reload            |
| `npm run build`   | Type-check, then build to `dist/`     |
| `npm run preview` | Serve the production build            |
| `npm run check`   | `astro check` and Biome               |
| `npm run fix`     | Apply Biome formatting and safe fixes |

## Editing content

| What                                                      | Where                             |
| --------------------------------------------------------- | --------------------------------- |
| Name, headline, links, availability                       | `src/config/site.ts`              |
| Case studies (frontmatter + write-up)                     | `src/content/projects/<slug>.mdx` |
| A case study's hero visual and interactive demo           | `src/components/projects/<slug>/` |
| Experience, education, publications, skills, testimonials | `src/content/*.yaml`              |
| Smaller GitHub projects                                   | `src/content/repos.yaml`          |
| Images (optimised at build time)                          | `src/assets/`                     |
| Videos, PDFs, licences, large demo data                   | `public/projects/<slug>/`         |

Schemas live in `src/content.config.ts`; the build fails if content doesn't match.

To add a case study, create `src/content/projects/<slug>.mdx`, `src/components/projects/<slug>/Hero.astro` and the
home-card glyph `src/components/glyphs/<slug>.astro`. The page, home card, table of contents, next-project link,
metadata and view transitions are generated.

## Project structure

```
public/                   served as-is: résumé, favicons, _headers, _redirects, per-project media
src/
  assets/                 images processed by astro:assets
  components/             layout pieces, MDX building blocks (mdx/), per-project heroes and demos (projects/)
  config/site.ts          identity and navigation
  hooks/                  in-view and auto-advance hooks shared by the demos
  content/                collections: projects (MDX) and YAML data
  layouts/Base.astro      document shell, SEO, fonts, theme
  pages/                  /, /projects/[slug]/, 404
  styles/                 tokens and base styles, prose, view transitions
```

## Deployment

Cloudflare builds every push to `main` with `npm run build`, then deploys `dist/` as static assets using `wrangler.jsonc`.
Old case-study URLs (`/tollgate/` and the others) redirect to `/projects/<slug>/` via `public/_redirects`.

The previous React and Vite version of the site is kept on the `v1` branch.

## Licence

The code is released under the [MIT License](LICENSE). It covers the code only, not the résumé, personal content or
images. Projects with their own licence ship it next to their media in `public/projects/<slug>/LICENSE.txt`.
Third-party code, course materials, datasets, media and dependencies remain subject to their respective terms.

See [SECURITY.md](SECURITY.md) to report a vulnerability.
