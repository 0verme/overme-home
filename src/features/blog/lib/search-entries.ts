import {
  blogPath,
  dictionaries,
  homePath,
  tokensPath,
  type Locale,
} from "@/lib/i18n"
import { getBlogPosts } from "@/features/doc/data/documents"
import { getProjects } from "@/features/portfolio/data/projects"

export type SearchEntry = {
  title: string
  href: string
  description?: string
}

export function getPostSearchEntries(locale: Locale): SearchEntry[] {
  return getBlogPosts(locale).map((post) => ({
    title: post.metadata.title,
    description: post.metadata.description,
    href: blogPath(locale, post.slug),
  }))
}

export function getPersonalSearchEntries(locale: Locale): SearchEntry[] {
  const t = dictionaries[locale]
  const home = homePath(locale)
  return [
    { title: t.home, href: home },
    { title: t.blog, href: blogPath(locale) },
    { title: t.aiUsage, href: tokensPath(locale) },
    { title: t.work, href: `${home}#projects` },
    { title: t.about, href: `${home}#hello` },
    ...getPostSearchEntries(locale),
    ...getProjects(locale).map((project) => ({
      title: project.title,
      description: project.summary,
      href: `${home}#projects-${project.id}`,
    })),
  ]
}
