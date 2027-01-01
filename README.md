# Gulovar website

[Model library](https://gulovar.com/models/) · [Documentation](https://gulovar.com/docs/) · [Blog](https://gulovar.com/blog/) · [CLI](https://github.com/gulovar/cli)

![Gulovar — Staying completely anonymous. A honey badger walks through a snowy forest at sunset.](.github/assets/article-1200x630.png)

[**gulovar.com**](https://gulovar.com/) is a static website built with React, TypeScript and Vite. Each model, guide and article has its own HTML page. Search and filtering run in the browser.

Gulovar is in closed beta. The catalogue shows sample prices. The guides use a placeholder API host. The published site accepts no credentials or inference requests.

## Run locally

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci --ignore-scripts
npm run dev
```

Open the local address printed by Vite. To inspect the generated site, run `npm run build` followed by `npm run preview`.

## Edit the site

| To change | Start here |
| --- | --- |
| Models, context windows and sample rates | [src/models.js](src/models.js) |
| Guides and reading order | [src/manual](src/manual) |
| Articles and publication dates | [src/blog](src/blog) |
| Routes, page titles and social previews | [pages/Site.tsx](pages/Site.tsx) |
| Published assets, sitemap and crawler instructions | [pages/build.mjs](pages/build.mjs) |

Model IDs match the publisher’s release name. Prices are integer US cents per million tokens. Check the original model card before changing an entry.

## Check a change

Install the Playwright browser once, then run the checks.

```sh
npx playwright install chromium --only-shell
npm run check
npm run build
npm test
```

Tests check the rendered HTML, internal links, metadata and content security policy. Chromium also exercises model search, client examples and guide navigation at desktop and mobile widths.

[GitHub Actions](.github/workflows/pages.yml) runs the checks for pull requests and publishes the contents of `dist/` to GitHub Pages from `main`.

## Credits

The site uses [Inter](https://github.com/rsms/inter), [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), [Geist Mono](https://github.com/vercel/geist-font), [Lucide](https://lucide.dev/) and [LobeHub Icons](https://github.com/lobehub/lobe-icons). The build collects [third-party notices](https://gulovar.com/third-party.txt) alongside the site.

Please [report security issues privately](SECURITY.md).
