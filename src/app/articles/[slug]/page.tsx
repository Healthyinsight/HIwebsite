import ArticleProgressSection from '@/components/ArticleProgressSection'
import ArticleEmailGate from '@/components/ArticleEmailGate'
import ArticleScrollUI from '@/components/ArticleScrollUI'
import Footer from '@/components/Footer'
import { mdxComponents } from '@/components/MdxComponents'
import { getArticles } from '@/lib/articles'
import References, { makeCite } from '@/components/References'
import AuthorCard from '@/components/AuthorCard'
import RelatedArticles from '@/components/RelatedArticles'
import ArticleNewsletterBlock from '@/components/ArticleNewsletterBlock'
import { getSourcesForSlug } from '@/lib/sources'
import { compileMDX } from 'next-mdx-remote/rsc'
import { getRawArticleSource } from '@/lib/articleBodies'
import { pillarGradients } from '@/lib/pillars'
import { logger } from '@/lib/logger'
import { getTrailForArticle } from '@/lib/trails'
import { levelDescription, levelLabel } from '@/lib/levels'
import { articleSchema, breadcrumbSchema, jsonLd } from '@/lib/schema'
import EvidenceSummary from '@/components/article/EvidenceSummary'
import ArticleHeroArt from '@/components/article/ArticleHeroArt'
import { ArticleChart, parseChartSpec } from '@/components/article/ArticleCharts'
import { SectionFrame, sectionComponentOverrides, splitSections } from '@/components/article/ArticleSections'
import type { SectionKind } from '@/components/article/ArticleSections'
import { buildEvidenceProfile } from '@/lib/evidenceProfile'
import type { Source } from '@/lib/sources'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from 'react'
import { isValidElement } from 'react'

export const revalidate = 60
export const dynamicParams = true

export async function generateStaticParams() {
  const allArticles = await getArticles()
  return allArticles.map(a => ({ slug: a.slug }))
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params
  const allArticles = await getArticles()
  const article = allArticles.find(a => a.slug === slug)
  if (!article) return {}
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/articles/${slug}` },
    openGraph: {
      type: 'article',
      title: article.title,
      description: article.excerpt,
      url: `/articles/${slug}`,
      publishedTime: article.publishedAt,
      modifiedTime: article.lastReviewed ?? article.publishedAt,
      authors: ['Filip Berggren'],
    },
  }
}

/**
 * Fenced ```json blocks with a "chart" key render as figures; every other code
 * block falls through to a plain <pre>.
 */
function makePre(sources: Source[]) {
  return function Pre(props: ComponentPropsWithoutRef<'pre'>) {
    const child = props.children
    if (isValidElement<{ children?: ReactNode }>(child) && typeof child.props.children === 'string') {
      const spec = parseChartSpec(child.props.children)
      if (spec) return <ArticleChart spec={spec} sources={sources} />
    }
    return (
      <pre
        style={{ background: 'var(--cream)', border: '1px solid var(--sand)', borderRadius: '12px', padding: '16px 18px', overflowX: 'auto', fontSize: '13px', margin: '0 0 24px' }}
        {...props}
      />
    )
  }
}

export default async function ArticlePage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const allArticles = await getArticles()
  const article = allArticles.find(a => a.slug === slug)
  if (!article) notFound()

  // ── Reference list, and the <Cite /> marker bound to it ─
  const sources = getSourcesForSlug(slug)
  const evidenceProfile = buildEvidenceProfile(sources)
  const verdict = article.verdict ?? article.tldr?.[0] ?? article.excerpt
  const takeaways = article.verdict ? article.tldr : article.tldr?.slice(1)

  // ── MDX body, one compiled block per `## ` section ─
  // Known sections (protocol, evidence, mistakes, bottom line) get their own
  // frame. A newsletter block sits right after the protocol, the point where a
  // reader has just got something useful.
  let sections: { kind: SectionKind; content: ReactElement }[] | null = null
  try {
    const source = getRawArticleSource(slug)
    if (source === null) throw Object.assign(new Error('no local MDX'), { code: 'ENOENT' })
    const base = { ...mdxComponents, Cite: makeCite(sources), pre: makePre(sources) }
    sections = await Promise.all(
      splitSections(source)
        // The Research Library list below replaces a hand-written sources section.
        .filter(section => !(section.kind === 'sources' && sources.length > 0))
        .map(async section => ({
        kind: section.kind,
        content: (await compileMDX({
          source: section.source,
          components: { ...base, ...sectionComponentOverrides(section.kind) },
        })).content,
      })),
    )
  } catch (err) {
    if ((err as { code?: string }).code !== 'ENOENT') {
      logger.error('MDX compilation failed', { slug, err: String(err) })
    }
    sections = null
  }
  const protocolIndex = sections?.findIndex(sec => sec.kind === 'protocol') ?? -1
  const newsletterAfter = protocolIndex !== -1 && protocolIndex < (sections?.length ?? 0) - 1 ? protocolIndex : -1

  // ── Trail context ────────────────────────────────────────────────────────
  const trailContext = getTrailForArticle(slug)
  const trail = trailContext?.trail ?? null
  const stepIndex = trailContext?.stepIndex ?? -1
  const currentStep = trail ? trail.steps[stepIndex] : null
  const gateLevel = currentStep?.level ?? 0
  const activeSteps = trail
    ? trail.steps.filter(s => !s.comingSoon && !!s.slug)
    : []
  const activeIndex = activeSteps.findIndex(s => s.slug === slug)
  const prevStep = activeIndex > 0 ? activeSteps[activeIndex - 1] : null
  const nextStep = activeIndex !== -1 && activeIndex < activeSteps.length - 1
    ? activeSteps[activeIndex + 1]
    : null

  // ── Related reading: the rest of the trail, else the same pillar ─────────
  const bySlug = new Map(allArticles.map(a => [a.slug, a]))
  const trailRelated = activeSteps
    .filter(step => step.slug !== slug)
    .map(step => bySlug.get(step.slug))
    .filter((a): a is NonNullable<typeof a> => a !== undefined)
  const related = (trailRelated.length > 0
    ? trailRelated
    : allArticles.filter(a => a.pillar === article.pillar && a.slug !== slug)
  ).slice(0, 3)
  const relatedHeading = trailRelated.length > 0
    ? `More in ${trail?.name ?? 'this trail'}`
    : `More on ${article.pillar}`

  const breadcrumb = breadcrumbSchema([
    { name: 'Home', url: '/' },
    ...(trail
      ? [{ name: trail.name, url: `/trails/${trail.id}` }]
      : [{ name: 'Articles', url: '/articles' }]),
    { name: article.title, url: `/articles/${slug}` },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([articleSchema(article, sources), breadcrumb])}
      />
      <ArticleScrollUI />
      <main>
        {/* Header */}
        <div className="section-pad" style={{ background: pillarGradients[article.pillar], paddingBottom: 'clamp(48px, 10vw, 84px)', position: 'relative', overflow: 'hidden' }}>
          {article.heroImage ? (
            <>
              <Image src={article.heroImage.src} alt={article.heroImage.alt} fill priority sizes="100vw" style={{ objectFit: 'cover', opacity: 0.35, mixBlendMode: 'luminosity' }} />
              <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(15,42,63,0.85) 0%, rgba(15,42,63,0.35) 100%)' }} />
            </>
          ) : (
            <ArticleHeroArt slug={slug} pillar={article.pillar} />
          )}
          <div className="container" style={{ maxWidth: '720px', position: 'relative', zIndex: 1 }}>

            {/* Trail back-link + breadcrumb */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
              {trail ? (
                <>
                  <Link href={`/trails/${trail.id}`} style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>
                    ← {trail.name}
                  </Link>
                  <span style={{ color: 'rgba(255,255,255,0.3)' }}>/</span>
                  <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)', textTransform: 'capitalize' }}>{article.pillar}</span>
                </>
              ) : (
                <>
                  <Link href="/articles" style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Articles</Link>
                  <span style={{ color: 'rgba(255,255,255,0.3)' }}>/</span>
                  <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', textTransform: 'capitalize' }}>{article.pillar}</span>
                </>
              )}
            </div>

            {/* Badge row */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
              {trail && currentStep ? (
                <span style={{ display: 'inline-flex', background: 'rgba(255,255,255,0.18)', color: 'rgba(255,255,255,0.95)', fontSize: '10px', fontWeight: 600, letterSpacing: '1.2px', textTransform: 'uppercase', padding: '5px 14px', borderRadius: '100px' }}>
                  {trail.name} · Level {currentStep.level} of {activeSteps.length}
                </span>
              ) : article.level ? (
                <span title={levelDescription(article.level)} style={{ display: 'inline-flex', background: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.9)', fontSize: '10px', fontWeight: 500, letterSpacing: '1.2px', textTransform: 'uppercase', padding: '5px 14px', borderRadius: '100px' }}>
                  Level {article.level}
                </span>
              ) : null}
              {article.format && (
                <span style={{ display: 'inline-flex', background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.75)', fontSize: '10px', fontWeight: 500, letterSpacing: '1.2px', textTransform: 'uppercase', padding: '5px 14px', borderRadius: '100px' }}>
                  {article.format.charAt(0).toUpperCase() + article.format.slice(1)}
                </span>
              )}
            </div>

            {article.level !== undefined && (
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', margin: '0 0 18px' }}>
                Level {article.level} of 5: {levelLabel(article.level).toLowerCase()}. {levelDescription(article.level)}
              </p>
            )}

            <h1 style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontSize: 'clamp(1.75rem, 6vw, 2.75rem)', fontWeight: 400, color: 'white', lineHeight: 1.15, letterSpacing: '-0.5px', marginBottom: '20px' }}>
              {article.title}
            </h1>

            <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>
                {new Date(article.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
              <span style={{ width: '3px', height: '3px', borderRadius: '50%', background: 'rgba(255,255,255,0.3)', display: 'inline-block' }} />
              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>{article.readingTime} read</span>
              <span style={{ width: '3px', height: '3px', borderRadius: '50%', background: 'rgba(255,255,255,0.3)', display: 'inline-block' }} />
              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>By Filip Berggren</span>
            </div>
          </div>
        </div>

        <ArticleEmailGate level={gateLevel}>
        <section className="section-pad" style={{ background: 'var(--warm)' }}>
          <div className="container" style={{ maxWidth: '720px' }}>

            <EvidenceSummary
              verdict={verdict}
              strength={article.evidenceStrength}
              note={article.evidenceNote}
              takeaways={takeaways}
              profile={evidenceProfile}
            />

            {/* Article body: MDX when available */}
            {sections ? (
              <article style={{ marginBottom: '36px' }}>
                {sections.map((sec, i) => (
                  <div key={i}>
                    <SectionFrame kind={sec.kind}>{sec.content}</SectionFrame>
                    {i === newsletterAfter && <ArticleNewsletterBlock variant="mid" source="newsletter" />}
                  </div>
                ))}
              </article>
            ) : article.externalArticleUrl ? (
              <div style={{ background: 'var(--cream)', borderRadius: '14px', padding: '20px 24px', marginBottom: '36px' }}>
                <p style={{ fontSize: '14px', color: 'var(--navy)', lineHeight: 1.6, margin: '0 0 16px' }}>
                  The full write-up (including sources and evidence ratings) for this topic is available at the link below. On-site MDX will replace this once migration is complete.
                </p>
                <a
                  href={article.externalArticleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: 'white',
                    background: 'var(--blue-mid)',
                    textDecoration: 'none',
                    padding: '12px 22px',
                    borderRadius: '100px',
                  }}
                >
                  Read full article
                  <span style={{ fontSize: '12px', opacity: 0.9 }} aria-hidden>↗</span>
                </a>
              </div>
            ) : (
              <div style={{ background: 'var(--cream)', borderRadius: '14px', padding: '20px 24px', marginBottom: '36px' }}>
                <p style={{ fontSize: '14px', color: 'var(--navy)', lineHeight: 1.6, margin: 0 }}>
                  Full article text for this page is not available yet. Browse{' '}
                  <Link href="/articles" style={{ color: 'var(--blue-mid)', fontWeight: 500 }}>
                    all articles
                  </Link>
                  {' '}or return to the{' '}
                  <Link href="/" style={{ color: 'var(--blue-mid)', fontWeight: 500 }}>
                    homepage
                  </Link>
                  .
                </p>
              </div>
            )}

            {/* References — renders nothing when the article has no sources */}
            <References sources={sources} />

            <AuthorCard lastReviewed={article.lastReviewed} publishedAt={article.publishedAt} />

            <RelatedArticles articles={related} heading={relatedHeading} />

            <ArticleNewsletterBlock source="newsletter" />

            {/* Interactive progress — mark read + micro-quiz for all trail articles */}
            {trail !== null && (
              <ArticleProgressSection
                slug={slug}
                level={article.level ?? 1}
                trail={trail}
              />
            )}

            {/* Continue learning CTA — shown before the separator for trail articles */}
            {trail !== null && (
              <div style={{ background: 'var(--navy)', borderRadius: '20px', padding: 'clamp(22px, 5vw, 32px)', marginBottom: '36px' }}>
                {nextStep ? (
                  <>
                    <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--blue-pale)', marginBottom: '10px' }}>
                      Continue learning: {trail.name} · Level {article.level ?? 1}
                    </div>
                    <div style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontSize: 'clamp(16px, 4vw, 20px)', fontWeight: 400, color: 'white', lineHeight: 1.3, marginBottom: '20px' }}>
                      {nextStep.title}
                    </div>
                    <Link
                      href={`/articles/${nextStep.slug}`}
                      style={{ display: 'inline-block', background: 'var(--blue-mid)', color: 'white', borderRadius: '100px', padding: '12px 26px', fontSize: '14px', fontWeight: 500, textDecoration: 'none' }}
                    >
                      Next article →
                    </Link>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--blue-pale)', marginBottom: '10px' }}>
                      Trail complete: {trail.name}
                    </div>
                    <div style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontSize: 'clamp(16px, 4vw, 20px)', fontWeight: 400, color: 'white', lineHeight: 1.3, marginBottom: '20px' }}>
                      You&apos;ve finished every article in this trail.
                    </div>
                    <Link
                      href={`/trails/${trail.id}`}
                      style={{ display: 'inline-block', background: 'var(--blue-mid)', color: 'white', borderRadius: '100px', padding: '12px 26px', fontSize: '14px', fontWeight: 500, textDecoration: 'none' }}
                    >
                      Back to trail →
                    </Link>
                  </>
                )}
              </div>
            )}

            <hr style={{ border: 'none', borderTop: '1px solid var(--sand)', margin: '48px 0' }} />

            {/* Navigation footer */}
            {trail ? (
              /* Trail navigation */
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
                <div>
                  {prevStep ? (
                    <Link href={`/articles/${prevStep.slug}`} style={{ fontSize: '14px', color: 'var(--navy)', fontWeight: 500, textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 400, letterSpacing: '0.5px', textTransform: 'uppercase' }}>← Previous</span>
                      <span>{prevStep.title}</span>
                    </Link>
                  ) : (
                    <Link href={`/trails/${trail.id}`} style={{ fontSize: '14px', color: 'var(--navy)', fontWeight: 500, textDecoration: 'none' }}>
                      ← {trail.name}
                    </Link>
                  )}
                </div>
                <div style={{ textAlign: 'right' }}>
                  {nextStep && (
                    <Link href={`/articles/${nextStep.slug}`} style={{ fontSize: '14px', color: 'var(--navy)', fontWeight: 500, textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: '3px', alignItems: 'flex-end' }}>
                      <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 400, letterSpacing: '0.5px', textTransform: 'uppercase' }}>Next →</span>
                      <span>{nextStep.title}</span>
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              /* Solo article — trails discovery CTA */
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <Link href="/articles" style={{ fontSize: '14px', color: 'var(--navy)', fontWeight: 500, textDecoration: 'none' }}>
                  ← All articles
                </Link>
                <Link href="/trails" style={{ fontSize: '14px', color: 'var(--blue-mid)', fontWeight: 500, textDecoration: 'none' }}>
                  Discover a learning trail →
                </Link>
              </div>
            )}
          </div>
        </section>
        </ArticleEmailGate>
      </main>
      <Footer />
    </>
  )
}
