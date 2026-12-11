# Development

This guide explains how to set up and work on 0verme Home locally.

## Prerequisites

- [Node.js](https://nodejs.org/) 22 or later
- [pnpm](https://pnpm.io/)
- [Git](https://git-scm.com/)
- [Portless](https://port1355.dev/) if you want the configured local hostname

## Setup

### 1. Clone the fork

```bash
git clone https://github.com/0verme/overme-home.git
cd overme-home
```

### 2. Install dependencies and configure the environment

```bash
pnpm install
cp .env.example .env.local
```

Edit `.env.local` for your own development environment. Keep credentials out of Git.

### 3. Run the development server

```bash
pnpm dev
```

With Portless, the configured local URL is `https://overme-home.localhost`.

## Validation

```bash
pnpm lint
pnpm test:run
pnpm build
pnpm check-types
pnpm check:routes build
```

If a production build reports deleted routes from `.next/dev/types`, stop the dev server and remove that generated cache before rebuilding.

## Public routes

When adding a public page, endpoint, redirect, rewrite, or `public/` file, review and update [`src/config/public-routes.json`](./src/config/public-routes.json). New blog slugs are derived from the localized MDX content; they do not need individual allowlist entries. Keep component demos internal rather than restoring the upstream registry or template routes. See the [route audit](./docs/PUBLIC_ROUTE_AUDIT.md) and [standalone CI smoke tests](./docs/CI_ARTIFACTS.md).

## Fork attribution

This repository is a fork of [ncdai/chanhdai.com](https://github.com/ncdai/chanhdai.com). The upstream MIT license, copyright notice, and trademark policy are retained.
