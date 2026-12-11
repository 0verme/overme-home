# AI agent guidelines for 0verme Home

Next.js App Router personal homepage and bilingual blog. Shared shadcn/ui primitives are local; there is no public component registry or template demo site.

**Stack**: TypeScript, React, Tailwind CSS, shadcn/ui, MDX, Vitest, pnpm

## Project structure

| Directory                              | Purpose                                    |
| -------------------------------------- | ------------------------------------------ |
| `src/app/`                             | Pages, layouts, and public handlers        |
| `src/components/`                      | Shared UI components                       |
| `src/features/`                        | Blog, portfolio, and AI usage features     |
| `src/config/`                          | Site config, structured data, route policy |
| `src/scripts/`                         | Route verification and open-source stats   |
| `src/hooks/`, `src/lib/`, `src/utils/` | Hooks, libraries, and utilities            |

## Content and public routes

- Published MDX lives under `src/features/doc/content/blog/{zh,en}/`; `documents.ts` loads posts per locale. Keep translation keys and links aligned.
- When adding a public page, endpoint, alias, or static file, review `src/config/public-routes.json`. Blog slugs are derived from MDX. See [the route audit](docs/PUBLIC_ROUTE_AUDIT.md).
- Do not reintroduce template routes or a public component registry when updating UI primitives. Keep applicable source attribution, `LICENSE`, and `TRADEMARK.md`.

## Coding guidelines

- TypeScript strict mode; explicit types when necessary
- Kebab-case file naming and descriptive names
- No emojis in code, comments, or commit messages
- Tailwind CSS; support dark and light modes
- Headings in sentence case

## Commands

```bash
pnpm dev
pnpm lint
pnpm test:run
pnpm build
pnpm check-types
pnpm check:routes build
```

With Portless, use `https://overme-home.localhost` for dev. CI also uses a loopback port for the standalone production server smoke test.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
