import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"))
const policy = readJson(
  new URL("../config/public-routes.json", import.meta.url)
)
const internal = new Set(["/_not-found", "/_global-error"])
const locales = ["zh", "en"].map((locale) => ({
  locale,
  prefix: locale === "en" ? "/en" : "",
  slugs: readdirSync(
    new URL(`../features/doc/content/blog/${locale}/`, import.meta.url)
  )
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.slice(0, -4)),
}))
const articles = locales.flatMap(({ prefix, slugs }) =>
  slugs.map((slug) => `${prefix}/blog/${slug}`)
)
const markdownHandlers = locales.flatMap(({ locale, slugs }) =>
  slugs.map((slug) => `/blog-content/${locale}/${slug}`)
)
const staticPaths = [
  ...policy.sitemapPages,
  ...policy.endpoints,
  ...policy.review,
]
const samePaths = (actual, expected, name) =>
  assert.deepEqual([...actual].sort(), [...expected].sort(), name)
const routesBySource = (routes) => {
  const bySource = Object.fromEntries(
    routes.map(({ source, destination }) => [source, destination])
  )
  assert.equal(
    Object.keys(bySource).length,
    routes.length,
    "Duplicate custom route sources"
  )
  return bySource
}

function checkBuild(dir, publicDir) {
  const app = readJson(join(dir, "app-path-routes-manifest.json"))
  const server = readJson(join(dir, "server/app-paths-manifest.json"))
  const routing = readJson(join(dir, "routes-manifest.json"))
  const prerender = readJson(join(dir, "prerender-manifest.json"))
  const isPublic = (route) => !internal.has(route)

  samePaths(
    Object.values(app).filter(isPublic),
    [...staticPaths, ...policy.dynamic],
    "App route allowlist"
  )
  samePaths(
    Object.keys(server),
    Object.keys(app),
    "Compiled page and handler entries"
  )
  samePaths(
    routing.staticRoutes.map(({ page }) => page).filter(isPublic),
    staticPaths,
    "Static routing table"
  )
  samePaths(
    routing.dynamicRoutes.map(({ page }) => page),
    policy.dynamic,
    "Dynamic routing table"
  )
  samePaths(
    Object.keys(prerender.routes).filter(isPublic),
    [
      ...staticPaths.filter(
        (path) => path !== "/og/simple" && path !== "/og/domain"
      ),
      ...articles,
      ...markdownHandlers,
    ],
    "Prerendered output (including unlinked pages)"
  )
  const redirects = routing.redirects.filter((route) => !route.internal)
  assert.ok(
    redirects.every(({ statusCode }) => statusCode === 308),
    "Unexpected redirect status"
  )
  assert.deepEqual(
    routesBySource(redirects),
    policy.redirects,
    "Redirect allowlist"
  )
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(routing.rewrites).map(([phase, routes]) => [
        phase,
        routesBySource(routes),
      ])
    ),
    policy.rewrites,
    "Rewrite allowlist"
  )

  const assets = readdirSync(publicDir, {
    recursive: true,
    withFileTypes: true,
  })
    .filter((entry) => !entry.isDirectory())
    .map(
      (entry) => `/${relative(publicDir, join(entry.parentPath, entry.name))}`
    )
  samePaths(assets, policy.assets, "public/ files")
  for (const path of ["blocks", "components", "preview", "r", "doc.md"]) {
    assert.ok(
      !existsSync(join(dir, "server/app", path)),
      `Retired artifacts under ${path}`
    )
  }
  console.log(
    `Build: ${Object.values(app).filter(isPublic).length} app patterns, ${Object.keys(prerender.routes).filter(isPublic).length} prerenders, ${assets.length} public assets`
  )
}

async function checkHttp(origin) {
  let checked = 0
  async function request(path, status, headers) {
    const response = await fetch(new URL(path, origin), {
      redirect: "manual",
      signal: AbortSignal.timeout(20_000),
      headers,
    })
    assert.equal(
      response.status,
      status,
      `${path} status (${JSON.stringify(headers ?? {})})`
    )
    checked++
    return response
  }
  async function statusOnly(path, status, headers) {
    const response = await request(path, status, headers)
    await response.body?.cancel()
    return response.headers
  }

  for (const path of [
    ...policy.retiredExamples,
    "/api/registry",
    "/blog/not-a-published-post",
    "/en/tags/not-a-real-tag",
  ]) {
    const headers = await statusOnly(path, 404)
    assert.equal(headers.get("location"), null, `${path} must not redirect`)
  }
  for (const path of [
    "/components/middle-truncation",
    "/blog/middle-truncation",
    "/blog/middle-truncation.md",
  ]) {
    await statusOnly(path, 404, { Accept: "text/markdown" })
  }

  for (const path of [
    ...staticPaths,
    ...policy.assets,
    ...articles,
    ...markdownHandlers,
  ]) {
    const headers = await statusOnly(path, 200)
    if (path.startsWith("/og/"))
      assert.match(headers.get("content-type"), /^image\/png\b/)
    if (path.endsWith("/bio.md"))
      assert.match(headers.get("content-type"), /^text\/markdown\b/, path)
    if (path === "/vcard")
      assert.match(headers.get("content-type"), /^text\/x-vcard\b/)
  }

  for (const [path, destination] of Object.entries(policy.redirects)) {
    const paths = path.startsWith("/:doc(")
      ? ["/awards.md", "/certifications.md", "/intellectual-property.md"]
      : [path]
    for (const alias of paths) {
      const headers = await statusOnly(alias, 308)
      assert.equal(headers.get("location"), destination, alias)
    }
  }
  for (const [path, destination] of [
    [
      "/tags/%E6%95%B0%E6%8D%AE%E4%BB%93%E5%BA%93?q=SQL",
      "/blog?q=SQL&tag=%E6%95%B0%E6%8D%AE%E4%BB%93%E5%BA%93",
    ],
    ["/en/tags/data-engineering", "/en/blog?tag=Data+Engineering"],
  ]) {
    const headers = await statusOnly(path, 308)
    assert.equal(headers.get("location"), destination, path)
  }

  const markdownAliases = [
    ...articles.map((article) => `${article}.md`),
    ...articles
      .filter((article) => article.startsWith("/blog/"))
      .map((article) => `${article}.mdx`),
    "/index.md",
    "/en/index.md",
  ]
  for (const path of markdownAliases) {
    assert.match(
      (await statusOnly(path, 200)).get("content-type"),
      /^text\/markdown\b/,
      path
    )
  }
  for (const path of ["/", "/en", ...articles]) {
    assert.match(
      (await statusOnly(path, 200, { Accept: "text/markdown" })).get(
        "content-type"
      ),
      /^text\/markdown\b/,
      path
    )
  }
  assert.match((await statusOnly("/rss", 200)).get("content-type"), /rss\+xml/)

  const sitemap = await (await request("/sitemap.xml", 200)).text()
  const sitemapPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, url]) => new URL(url).pathname
  )
  samePaths(
    sitemapPaths,
    [...policy.sitemapPages, ...articles],
    "Sitemap URL allowlist"
  )
  const templateLinks =
    /https?:\/\/[^\s"<)]+\/(?:blocks|preview|components|r|registry)(?:[/.]|$)/
  for (const path of [
    "/llms.txt",
    "/en/llms.txt",
    "/blog.md",
    "/en/blog.md",
    "/blog/rss",
    "/en/blog/rss",
  ]) {
    assert.doesNotMatch(
      await (await request(path, 200)).text(),
      templateLinks,
      path
    )
  }
  console.log(`HTTP: ${checked} checks passed at ${origin}`)
}

const [mode, target, assetsDir] = process.argv.slice(2)
if (mode === "build") checkBuild(target ?? ".next", assetsDir ?? "public")
else if (mode === "http" && target) await checkHttp(target)
else
  throw new Error(
    "Usage: pnpm check:routes build [next-dir] [public-dir] | http <origin>"
  )
