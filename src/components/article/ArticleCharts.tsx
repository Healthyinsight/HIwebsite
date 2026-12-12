import type { ReactNode } from 'react'
import type { Source } from '@/lib/sources'

/**
 * Data-driven figures for article bodies. Authored as a fenced ```json block
 * with a "chart" key, so they work both in MDX files and in Notion code blocks
 * (the Notion publisher writes code blocks through as fenced blocks).
 *
 *   { "chart": "stats", "data": [{ "value": "7–9 h", "label": "..." }] }
 *   { "chart": "bar",   "title": "...", "unit": "%", "data": [{ "label": "...", "value": 9 }] }
 *   { "chart": "range", "title": "...", "unit": "g/h", "data": [{ "label": "...", "min": 30, "max": 60 }] }
 *
 * Every figure takes an optional "source" (free text) and "cite" (Research
 * Library id), so a chart never shows a number without saying where it is from.
 */

interface ChartBase {
  title?: string
  caption?: string
  source?: string
  sourceUrl?: string
  cite?: string
}

export interface StatsSpec extends ChartBase {
  chart: 'stats'
  data: { value: string; label: string }[]
}

export interface BarSpec extends ChartBase {
  chart: 'bar'
  unit?: string
  max?: number
  data: { label: string; value: number; highlight?: boolean }[]
}

export interface RangeSpec extends ChartBase {
  chart: 'range'
  unit?: string
  max?: number
  data: { label: string; min: number; max: number; note?: string }[]
}

export type ChartSpec = StatsSpec | BarSpec | RangeSpec

export function parseChartSpec(raw: string): ChartSpec | null {
  try {
    const spec = JSON.parse(raw) as Partial<ChartSpec>
    if (!spec || typeof spec !== 'object' || !Array.isArray(spec.data)) return null
    if (spec.chart === 'stats' || spec.chart === 'bar' || spec.chart === 'range') return spec as ChartSpec
    return null
  } catch {
    return null
  }
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

function Figure({ spec, sources, children }: { spec: ChartBase; sources: Source[]; children: ReactNode }) {
  const citeIndex = spec.cite ? sources.findIndex(s => s.id === spec.cite) : -1
  const hasSource = spec.source || citeIndex !== -1
  return (
    <figure
      style={{
        margin: '36px 0',
        padding: 'clamp(20px, 5vw, 28px)',
        background: 'white',
        border: '1px solid var(--sand)',
        borderRadius: '18px',
      }}
    >
      {spec.title && (
        <p style={{ margin: '0 0 20px', fontFamily: 'var(--font-serif), Georgia, serif', fontSize: '19px', lineHeight: 1.3, color: 'var(--navy)' }}>
          {spec.title}
        </p>
      )}
      {children}
      {(spec.caption || hasSource) && (
        <figcaption style={{ marginTop: '18px', paddingTop: '14px', borderTop: '1px solid var(--sand)', fontSize: '12px', lineHeight: 1.55, color: 'var(--muted)' }}>
          {spec.caption && <span>{spec.caption} </span>}
          {hasSource && (
            <span>
              Source:{' '}
              {spec.sourceUrl ? (
                <a href={spec.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue)' }}>
                  {spec.source ?? spec.sourceUrl}
                </a>
              ) : (
                spec.source ?? sources[citeIndex].citation
              )}
              {citeIndex !== -1 && (
                <a href={`#ref-${citeIndex + 1}`} style={{ color: 'var(--blue)', textDecoration: 'none', fontWeight: 600, marginLeft: '4px' }}>
                  [{citeIndex + 1}]
                </a>
              )}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  )
}

function Stats({ spec }: { spec: StatsSpec }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${spec.data.length > 3 ? 130 : 160}px, 1fr))`, gap: '20px' }}>
      {spec.data.map((d, i) => (
        <div key={i} style={{ borderLeft: '2px solid var(--blue)', paddingLeft: '14px' }}>
          <div style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontSize: 'clamp(28px, 7vw, 36px)', lineHeight: 1, color: 'var(--navy)', letterSpacing: '-0.5px' }}>
            {d.value}
          </div>
          <div style={{ marginTop: '8px', fontSize: '13px', lineHeight: 1.45, color: '#444440' }}>{d.label}</div>
        </div>
      ))}
    </div>
  )
}

function Bars({ spec }: { spec: BarSpec }) {
  const max = spec.max ?? Math.max(...spec.data.map(d => d.value)) * 1.1
  const anyHighlight = spec.data.some(d => d.highlight)
  return (
    <div style={{ display: 'grid', gap: '14px' }}>
      {spec.data.map((d, i) => {
        const strong = anyHighlight ? d.highlight : true
        return (
          <div key={i}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '13px', marginBottom: '6px' }}>
              <span style={{ color: 'var(--navy)' }}>{d.label}</span>
              <span style={{ color: 'var(--navy)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                {fmt(d.value)}{spec.unit ?? ''}
              </span>
            </div>
            <div style={{ height: '10px', background: 'var(--warm)', borderRadius: '5px', overflow: 'hidden' }}>
              <div style={{ width: `${Math.min(100, (d.value / max) * 100)}%`, height: '100%', borderRadius: '5px', background: strong ? 'var(--blue)' : 'var(--blue-pale)' }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Ranges({ spec }: { spec: RangeSpec }) {
  const max = spec.max ?? Math.max(...spec.data.map(d => d.max)) * 1.1
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(t => Math.round(max * t))
  const unit = spec.unit ? ` ${spec.unit}` : ''
  return (
    <div>
      <div style={{ display: 'grid', gap: '18px' }}>
        {spec.data.map((d, i) => {
          const left = (d.min / max) * 100
          const width = Math.max(1.5, ((d.max - d.min) / max) * 100)
          const zero = d.max === 0
          return (
            <div key={i}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ color: 'var(--navy)' }}>{d.label}</span>
                <span style={{ color: 'var(--navy)', fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                  {zero ? 'None needed' : d.min === d.max ? `${fmt(d.min)}${unit}` : `${fmt(d.min)}–${fmt(d.max)}${unit}`}
                </span>
              </div>
              <div style={{ position: 'relative', height: '12px', background: 'var(--warm)', borderRadius: '6px' }}>
                {!zero && (
                  <div style={{ position: 'absolute', left: `${left}%`, width: `${width}%`, top: 0, bottom: 0, borderRadius: '6px', background: 'linear-gradient(90deg, var(--blue-light), var(--blue))' }} />
                )}
              </div>
              {d.note && <div style={{ marginTop: '6px', fontSize: '12px', color: 'var(--muted)' }}>{d.note}</div>}
            </div>
          )
        })}
      </div>
      <div aria-hidden style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14px', fontSize: '11px', color: 'var(--muted)', fontVariantNumeric: 'tabular-nums' }}>
        {ticks.map(t => <span key={t}>{t}</span>)}
      </div>
    </div>
  )
}

export function ArticleChart({ spec, sources }: { spec: ChartSpec; sources: Source[] }) {
  return (
    <Figure spec={spec} sources={sources}>
      {spec.chart === 'stats' && <Stats spec={spec} />}
      {spec.chart === 'bar' && <Bars spec={spec} />}
      {spec.chart === 'range' && <Ranges spec={spec} />}
    </Figure>
  )
}
