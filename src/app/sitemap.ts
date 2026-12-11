import type { MetadataRoute } from "next"

import { SITE_INFO } from "@/config/site"
import { blogPath, LOCALES } from "@/lib/i18n"
import { getBlogPosts } from "@/features/doc/data/documents"

export const revalidate = false
export const dynamic = "force-static"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = LOCALES.flatMap((locale) =>
    getBlogPosts(locale).map((post) => ({
      url: `${SITE_INFO.url}${blogPath(locale, post.slug)}`,
      lastModified: new Date(post.metadata.updatedAt).toISOString(),
      alternates: {
        languages: {
          "zh-CN": `${SITE_INFO.url}${blogPath("zh", post.slug)}`,
          en: `${SITE_INFO.url}${blogPath("en", post.slug)}`,
        },
      },
    }))
  )

  const routes = ["", "/en", "/blog", "/en/blog", "/tokens", "/en/tokens"].map(
    (route) => ({
      url: `${SITE_INFO.url}${route}`,
      lastModified: new Date().toISOString(),
    })
  )

  return [...routes, ...posts]
}
