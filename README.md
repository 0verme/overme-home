# 0verme Home

0verme · 见远而行。A bilingual personal home for data engineering, AI tools, writing, and open source.

> **Fork attribution:** This repository is a fork of [ncdai/chanhdai.com](https://github.com/ncdai/chanhdai.com). The upstream MIT license, copyright notice, and trademark policy are retained.

## About this fork

The homepage presents a verified public profile, four selected projects, writing, and upstream contributions. Chinese lives at `/` and `/blog`; English lives at `/en` and `/en/blog`. Shared components retain the original Portfolio layout, light and dark themes, and interactive geometry.

The blog contains original and translated posts in both languages. See [the migration guide](./docs/BLOG_MIGRATION.md) and [41 legacy URL mappings](./docs/blog-redirects.json).

## Preserved capabilities

- Next.js App Router application with light and dark themes
- Bilingual MDX blog, RSS, sitemap, and `llms.txt` endpoints
- PWA manifest, SEO metadata, and JSON-LD structured data
- Command menu, responsive navigation, and shared UI primitives

Portfolio and social information is limited to verified public sources. The site does not publish a component registry, template previews, or component documentation. See the [public route audit](./docs/PUBLIC_ROUTE_AUDIT.md) for the allowlist and deployment checks.

## Public biography

The Chinese [bio.md](https://overme.cn/bio.md) and [English bio.md](https://overme.cn/en/bio.md) provide short and full bios, account spellings, projects, upstream contributions and selected writing. Both are linked from the homepage and the `llms.txt` index in their language. Edit the copy and article selection in [biography.ts](./src/features/portfolio/lib/biography.ts). The build reads profile links, projects and contribution records from the same data as the homepage.

## Getting started

Requirements: Node.js 22 or later and pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

If using Portless, the local host is `https://overme-home.localhost`. Configure `.env.local` for your local setup; do not add credentials to the repository.

## Useful commands

```bash
pnpm lint
pnpm test:run
pnpm build
pnpm check-types
pnpm check:routes build
```

## Project structure

- `src/components/ui/` — reusable UI primitives
- `src/features/portfolio/data/` — localized public profile, selected projects, and open-source stats
- `src/features/doc/content/blog/{zh,en}/` — articles paired by `translationKey`
- [`docs/OPEN_SOURCE_STATS.md`](./docs/OPEN_SOURCE_STATS.md) — featured repos and automatic stats refresh
- `src/config/` — site, public route allowlist, and structured-data configuration

The site defaults to `https://overme.cn`; use `NEXT_PUBLIC_APP_URL` for local or preview builds. Personal pages use separate Chinese and English root layouts so their server-rendered `html lang` is correct. Language switches perform full navigation; the theme preference persists.

## License and attribution

The upstream [MIT License](./LICENSE) and original copyright notice are preserved. See [TRADEMARK.md](./TRADEMARK.md) for the upstream trademark policy. This fork's source is available at [0verme/overme-home](https://github.com/0verme/overme-home).
