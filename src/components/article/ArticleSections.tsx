import type { ComponentPropsWithoutRef, ReactNode } from 'react'

/**
 * HI articles follow a fixed section structure ("Here's the thing", "Here's
 * what to do", "What the research shows", ...). The article page splits the
 * MDX body at each `## ` heading and gives the known sections their own
 * treatment, so every article gets the designed layout without any markup.
 * Unknown headings render as plain prose.
 */

export type SectionKind =
  | 'intro'
  | 'hook'
  | 'protocol'
  | 'evidence'
  | 'mechanism'
  | 'mistakes'
  | 'bottom-line'
  | 'sources'
  | 'plain'

const headingRules: [RegExp, SectionKind][] = [
  [/^here'?s the thing/i, 'hook'],
  [/^here'?s what to do|^what to do|^how to use it|^the protocol|^\d+ [\w-]*\s?steps/i, 'protocol'],
  [/^what the (research|studies|evidence) (shows?|says?)|^the evidence/i, 'evidence'],
  [/^why it works|^how it works|^the mechanism/i, 'mechanism'],
  [/^avoid these mistakes|^common mistakes|mistakes to avoid/i, 'mistakes'],
  [/^the bottom line|^bottom line/i, 'bottom-line'],
  [/^sources$|^references$/i, 'sources'],
]

export function kindForHeading(heading: string): SectionKind {
  const h = heading.replace(/[*_`]/g, '').trim()
  for (const [re, kind] of headingRules) if (re.test(h)) return kind
  return 'plain'
}

export interface RawSection {
  kind: SectionKind
  source: string
}

/** A numbered sub-step written as its own `##` heading, e.g. "## 1) Find your baseline". */
const STEP_HEADING = /^## (\d+[).:]|(step|protocol|phase|week)s? \d)/i

/**
 * Strips frontmatter and splits at level-2 headings, keeping each heading with
 * its body. Numbered step headings stay inside the section before them and are
 * demoted to `###`, so a protocol written as "## 1) ..." stays one card.
 */
export function splitSections(source: string): RawSection[] {
  const body = source.replace(/^---\n[\s\S]*?\n---\n?/, '')
  const sections: RawSection[] = []
  for (const part of body.split(/^(?=## (?!#))/m)) {
    if (part.trim().length === 0) continue
    const m = part.match(/^## (.+)$/m)
    if (!m || !part.startsWith('## ')) {
      sections.push({ kind: sections.length === 0 ? 'intro' : 'plain', source: part })
    } else if (STEP_HEADING.test(part) && sections.length > 0) {
      sections[sections.length - 1].source += '\n' + part.replace(/^## /, '### ')
    } else {
      sections.push({ kind: kindForHeading(m[1]), source: part })
    }
  }
  return sections
}

const eyebrowFor: Partial<Record<SectionKind, string>> = {
  protocol: 'Protocol',
  evidence: 'Evidence',
  mechanism: 'Mechanism',
  mistakes: 'Pitfalls',
}

const eyebrowStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '10px',
  fontSize: '11px',
  fontWeight: 600,
  letterSpacing: '1.4px',
  textTransform: 'uppercase' as const,
  color: 'var(--blue)',
  marginBottom: '-24px',
  marginTop: '48px',
}

/** Per-section overrides layered on top of the shared MDX component map. */
export function sectionComponentOverrides(kind: SectionKind): Record<string, unknown> {
  const flushH2 = (props: ComponentPropsWithoutRef<'h2'>) => (
    <h2
      style={{
        fontFamily: 'var(--font-serif), Georgia, serif',
        fontSize: 'clamp(1.35rem, 5vw, 1.75rem)',
        fontWeight: 400,
        color: 'var(--navy)',
        lineHeight: 1.25,
        letterSpacing: '-0.3px',
        margin: '0 0 18px',
      }}
      {...props}
    />
  )

  if (kind === 'protocol') return { h2: flushH2 }

  if (kind === 'mistakes') {
    return {
      h2: flushH2,
      li: ({ children, ...props }: ComponentPropsWithoutRef<'li'> & { step?: number }) => {
        delete (props as { step?: number }).step
        return (
          <li style={{ display: 'flex', gap: '14px', fontSize: 'clamp(15px, 4.2vw, 16.5px)', lineHeight: 1.7, color: '#444440', fontWeight: 300, marginBottom: '14px' }} {...props}>
            <span aria-hidden style={{ flexShrink: 0, width: '22px', height: '22px', borderRadius: '50%', border: '1.5px solid #8A4B3C', color: '#8A4B3C', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', lineHeight: 1, marginTop: '3px' }}>
              ×
            </span>
            <div style={{ minWidth: 0 }}>{children}</div>
          </li>
        )
      },
    }
  }

  if (kind === 'bottom-line') {
    return {
      h2: (props: ComponentPropsWithoutRef<'h2'>) => (
        <h2
          style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '1.4px', textTransform: 'uppercase', color: 'var(--blue-pale)', margin: '0 0 16px', fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
          {...props}
        />
      ),
      p: (props: ComponentPropsWithoutRef<'p'>) => (
        <p
          style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontSize: 'clamp(1.15rem, 4.4vw, 1.4rem)', lineHeight: 1.45, color: 'white', margin: '0 0 14px' }}
          {...props}
        />
      ),
      strong: (props: ComponentPropsWithoutRef<'strong'>) => <strong style={{ color: 'white', fontWeight: 400 }} {...props} />,
    }
  }

  return {}
}

/** Frame drawn around a compiled section. */
export function SectionFrame({ kind, children }: { kind: SectionKind; children: ReactNode }) {
  const eyebrow = eyebrowFor[kind]

  if (kind === 'protocol') {
    return (
      <section
        style={{
          margin: '44px 0',
          padding: 'clamp(22px, 5vw, 34px)',
          background: 'white',
          border: '1px solid var(--sand)',
          borderTop: '3px solid var(--blue)',
          borderRadius: '18px',
        }}
      >
        <p style={{ ...eyebrowStyle, marginTop: 0, marginBottom: '10px' }}>{eyebrow}</p>
        {children}
      </section>
    )
  }

  if (kind === 'mistakes') {
    return (
      <section
        style={{
          margin: '44px 0',
          padding: 'clamp(22px, 5vw, 34px)',
          background: 'var(--cream)',
          border: '1px solid var(--sand)',
          borderRadius: '18px',
        }}
      >
        <p style={{ ...eyebrowStyle, marginTop: 0, marginBottom: '10px', color: '#8A4B3C' }}>{eyebrow}</p>
        {children}
      </section>
    )
  }

  if (kind === 'bottom-line') {
    return (
      <section
        style={{
          margin: '48px 0',
          padding: 'clamp(24px, 6vw, 40px)',
          background: 'var(--navy)',
          borderRadius: '20px',
        }}
      >
        {children}
      </section>
    )
  }

  if (eyebrow) {
    return (
      <section>
        <p style={eyebrowStyle}>
          <span aria-hidden style={{ width: '18px', height: '1px', background: 'var(--blue)' }} />
          {eyebrow}
        </p>
        {children}
      </section>
    )
  }

  return <section>{children}</section>
}
