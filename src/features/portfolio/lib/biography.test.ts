import { describe, expect, it } from "vitest"

import { SITE_INFO } from "@/config/site"
import { renderLlmsIndex } from "@/features/blog/lib/publishing"
import { getProjects } from "@/features/portfolio/data/projects"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"

import upstream from "../data/generated/open-source-stats.json"
import { renderBiography } from "./biography"

describe("public biographies", () => {
  it.each([
    ["zh", "", "/en", "个人作品", "参与贡献的开源项目"],
    [
      "en",
      "/en",
      "",
      "Projects by 0verme",
      "Contributions to other open-source projects",
    ],
  ] as const)(
    "publishes linked, attributed %s copy",
    (locale, prefix, other, ownTitle, upstreamTitle) => {
      const index = renderLlmsIndex(locale)
      const bio = renderBiography(locale)
      const base = SITE_INFO.url
      expect(index.match(/^# /gm)).toHaveLength(1)
      expect(index).toContain(`](${base}${prefix}/bio.md)`)
      expect(index).not.toContain(`](${base}${other}/bio.md)`)
      expect(index).toContain(`](${base}${prefix}/about.md)`)
      expect(bio).toContain(`](${base}${other}/bio.md)`)
      expect(bio).toMatch(/^# 0verme\n/)
      expect(bio).toContain("`0`")
      expect(bio).toContain("`o`")
      for (const { href, handle } of SOCIAL_LINKS) {
        expect(bio).toContain(`@${handle}](${href})`)
      }
      for (const slug of [
        "data-warehouse-dilemma",
        "building-lineage-viewer",
        "ai-only-interprets-ledger-actions",
      ]) {
        expect(bio).toContain(`](${base}${prefix}/blog/${slug})`)
      }

      const projects = bio.split(`## ${ownTitle}\n`)[1].split("\n## ")[0]
      for (const project of getProjects(locale)) {
        expect(projects).toContain(`[${project.title}](${project.link})`)
        expect(projects).toContain(project.repositoryUrl)
      }
      for (const { url } of upstream.featuredRepos) {
        expect(projects).not.toContain(url)
        expect(bio.split(`## ${upstreamTitle}\n`)[1]).toContain(url)
      }
    }
  )
})
