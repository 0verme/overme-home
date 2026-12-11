import type { Locale } from "@/lib/i18n"

export type DocMetadata = {
  title: string
  description: string
  locale?: Locale
  translationKey?: string
  tags?: string[]
  author?: string
  sourcePath?: string
  translatedAt?: string
  translationOf?: string
  /**
   * Social/OG image URL for the post.
   * Use an absolute URL or a path under /public. Recommended size: 1200x630.
   */
  image?: string
  /** Assigned to localized blog posts by the content loader. */
  category?: "blog"
  /**
   * Flag to show a "New" badge/highlight in the UI.
   */
  new?: boolean
  updated?: boolean
  /**
   * Flag to feature the post on the homepage.
   */
  pinned?: boolean
  /**
   * Post creation date as an ISO date string (e.g. YYYY-MM-DD). Used for sorting.
   */
  createdAt: string
  /**
   * Last updated date as an ISO date string (e.g. YYYY-MM-DD).
   */
  updatedAt: string
}

export type Doc = {
  /** Parsed frontmatter metadata from the MDX file. */
  metadata: DocMetadata
  /** Slug derived from the MDX filename (without extension). */
  slug: string
  /** MDX content body without frontmatter. */
  content: string
}
