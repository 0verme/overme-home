import fs from "fs"
import path from "path"
import { cache } from "react"
import matter from "gray-matter"

import type { Locale } from "@/lib/i18n"
import type { Doc, DocMetadata } from "@/features/doc/types/document"

const CONTENT_PATH = "src/features/doc/content/blog"

function parseFrontmatter(fileContent: string) {
  const file = matter(fileContent)

  return {
    metadata: file.data as DocMetadata,
    content: file.content,
  }
}

function getMDXFiles(dir: string) {
  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx")
}

function readMDXFile(filePath: string) {
  const rawContent = fs.readFileSync(filePath, "utf-8")
  return parseFrontmatter(rawContent)
}

function readBlog(locale: Locale): Doc[] {
  const relativePath = `${CONTENT_PATH}/${locale}`
  const directory = path.join(process.cwd(), relativePath)

  return getMDXFiles(directory).map((file) => {
    const { metadata, content } = readMDXFile(path.join(directory, file))

    return {
      metadata: {
        ...metadata,
        category: "blog",
        locale,
        sourcePath: `${relativePath}/${file}`,
      },
      slug: path.basename(file, path.extname(file)),
      content,
    }
  })
}

function compareCreatedAt(a: Doc, b: Doc): number {
  return (
    new Date(b.metadata.createdAt).getTime() -
    new Date(a.metadata.createdAt).getTime()
  )
}

function sortBlogPosts(docs: Doc[]): Doc[] {
  return docs.sort(compareCreatedAt)
}

/** Blog slugs are unique within a locale, rather than across every document. */
export const getBlogPosts = cache((locale: Locale = "zh") => {
  return sortBlogPosts(readBlog(locale))
})

export function getBlogPost(slug: string, locale: Locale = "zh") {
  return getBlogPosts(locale).find((doc) => doc.slug === slug)
}

export function findNeighbour(docs: Doc[], slug: string) {
  const len = docs.length

  for (let i = 0; i < len; ++i) {
    if (docs[i].slug === slug) {
      return {
        previous: i > 0 ? docs[i - 1] : null,
        next: i < len - 1 ? docs[i + 1] : null,
      }
    }
  }

  return { previous: null, next: null }
}
