import { describe, expect, it } from "vitest"

import { blogPath, homePath, tokensPath } from "@/lib/i18n"
import { getBlogPosts } from "@/features/doc/data/documents"
import { getProjects } from "@/features/portfolio/data/projects"

import {
  getPersonalSearchEntries,
  getPostSearchEntries,
} from "./search-entries"

describe("public search indexes", () => {
  it.each(["zh", "en"] as const)(
    "indexes only the %s site, its articles and its projects",
    (locale) => {
      const home = homePath(locale)
      const postPaths = getBlogPosts(locale).map(({ slug }) =>
        blogPath(locale, slug)
      )
      const expected = [
        home,
        blogPath(locale),
        tokensPath(locale),
        `${home}#projects`,
        `${home}#hello`,
        ...postPaths,
        ...getProjects(locale).map(({ id }) => `${home}#projects-${id}`),
      ]
      const entries = getPersonalSearchEntries(locale)
      expect(entries.map(({ href }) => href)).toEqual(expected)
      expect(getPostSearchEntries(locale).map(({ href }) => href)).toEqual(
        postPaths
      )
      expect(JSON.stringify(entries)).not.toMatch(
        /middle-truncation|team-01|uptime-kuma|chanhdai/i
      )
    }
  )
})
