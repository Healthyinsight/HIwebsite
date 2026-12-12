import matter from 'gray-matter'
import { getRawArticleSource } from './articleBodies'

/** Returns the raw MDX body for a slug, or null if no file exists. */
export function getArticleContent(slug: string): string | null {
  const raw = getRawArticleSource(slug)
  if (raw === null) return null
  const { content } = matter(raw)
  if (!content.trim()) return null
  return content
}
