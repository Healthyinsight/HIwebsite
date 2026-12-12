import bodies from '@/generated/articleBodies.json'

const BODIES = bodies as Record<string, string>

/** Raw MDX source (frontmatter included) for a slug, or null when none exists. */
export function getRawArticleSource(slug: string): string | null {
  return Object.prototype.hasOwnProperty.call(BODIES, slug) ? BODIES[slug] : null
}
