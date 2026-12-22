import { decodeEmail } from "@/utils/string"

import { SITE_INFO } from "@/config/site"
import {
  bioPath,
  blogPath,
  dictionaries,
  homePath,
  type Locale,
} from "@/lib/i18n"
import { getBlogPosts } from "@/features/doc/data/documents"

import contributions from "../data/generated/open-source-stats.json"
import { OPEN_SOURCE_REPO_METADATA } from "../data/open-source"
import { getProjects } from "../data/projects"
import { SOCIAL, SOCIAL_LINKS } from "../data/social-links"
import { getUser } from "../data/user"

const copy = {
  zh: {
    short:
      "0verme 是杭州的数据工程师和独立开发者，开发了 Data Asset Portal 和 lineage-viewer，也在 sql.sb 用交互实验讲解数据仓库。",
    full: "0verme 是一名生活在杭州的数据工程师和独立开发者，曾参与湖仓建设，接入的 3,800 多张表来自 180 多个上游系统。\n\n「报表里这个数是怎么算出来的？」这个问题贯穿了 0verme 的两款开源作品。团队可以在 Data Asset Portal 里查清指标口径，再用 lineage-viewer 顺着血缘图，一路追到上游的表和字段。\n\n0verme 也把数仓经验做成了 sql.sb 上的交互实验。读者可以自己改一行 SQL，看看结果为什么变了。",
    identity: "网名与账号",
    spelling: "网名和账号以数字 `0` 开头，域名 `overme.cn` 以字母 `o` 开头。",
    intro: "完整介绍",
    projects: "个人作品",
    contributions: "参与贡献的开源项目",
    writing: "代表文章",
    changes: "已合并的 PR",
    alternate: "English",
  },
  en: {
    short:
      "0verme is a data engineer and independent developer in Hangzhou, China. Their projects include Data Asset Portal, lineage-viewer and the interactive SQL tutorials at sql.sb.",
    full: "0verme is a data engineer and independent developer based in Hangzhou, China. They helped build a lakehouse that brought together more than 3,800 tables from over 180 source systems.\n\n“Where did this number come from?” To answer that question, a team needs to know how the metric is defined and which source columns feed it. 0verme built Data Asset Portal to help teams look up those definitions and lineage-viewer to trace dependencies between tables and columns. At sql.sb, readers can edit SQL queries and see how their changes affect the results.",
    identity: "Name and profiles",
    spelling:
      "The name and handles start with the digit `0`. The domain `overme.cn` starts with the letter `o`.",
    intro: "Full bio",
    projects: "Projects by 0verme",
    contributions: "Contributions to other open-source projects",
    writing: "Selected writing",
    changes: "Merged pull requests",
    alternate: "中文",
  },
}

const selectedArticles = [
  "data-warehouse-dilemma",
  "building-lineage-viewer",
  "ai-only-interprets-ledger-actions",
]

export function renderBiography(locale: Locale) {
  const t = copy[locale]
  const user = getUser(locale)
  const email = decodeEmail(user.emailB64)
  const other = locale === "zh" ? "en" : "zh"
  const links = SOCIAL_LINKS.map(
    (profile) => `- [${profile.title} @${profile.handle}](${profile.href})`
  )
  const projects = getProjects(locale).map((project) => {
    const source =
      project.repositoryUrl && project.repositoryUrl !== project.link
        ? ` · [${dictionaries[locale].source}](${project.repositoryUrl})`
        : ""
    return `- [${project.title}](${project.link})${source} — ${project.summary}`
  })
  const upstream = contributions.featuredRepos.map(({ repo, url }) => {
    const metadata = OPEN_SOURCE_REPO_METADATA[repo]
    const name = metadata?.name ?? repo.split("/").at(-1)
    const detail = metadata?.description?.[locale]
    const prs = `${url}/pulls?q=is%3Apr+is%3Amerged+author%3A${SOCIAL.github.handle}`
    return `- [${name}](${url}) · [${t.changes}](${prs})${detail ? ` — ${detail}` : ""}`
  })
  const articles = getBlogPosts(locale)
    .filter(({ slug }) => selectedArticles.includes(slug))
    .map(
      ({ metadata, slug }) =>
        `- [${metadata.title}](${SITE_INFO.url}${blogPath(locale, slug)})`
    )

  return (
    [
      `# ${user.displayName}`,
      `[${locale === "zh" ? "见远而行" : "Horizon Joins Journey"}](${SITE_INFO.url}${homePath(locale)}) · [${t.alternate}](${SITE_INFO.url}${bioPath(other)})`,
      `> ${t.short}`,
      `## ${t.intro}`,
      t.full,
      `## ${t.identity}`,
      t.spelling,
      [
        `- [${user.website}](${user.website})`,
        ...links,
        `- [${email}](mailto:${email})`,
      ].join("\n"),
      `## ${t.projects}`,
      projects.join("\n"),
      ...(upstream.length
        ? [`## ${t.contributions}`, upstream.join("\n")]
        : []),
      `## ${t.writing}`,
      articles.join("\n"),
    ].join("\n\n") + "\n"
  )
}
