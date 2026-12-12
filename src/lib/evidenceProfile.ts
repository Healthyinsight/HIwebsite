import type { Source } from './sources'

/**
 * Groups an article's Research Library sources by study design, so the
 * evidence summary can show what the conclusion rests on without anyone
 * typing it. Derived entirely from hi-sources.json.
 */
export type DesignTier = 'synthesis' | 'trial' | 'observational' | 'expert'

export const designTierLabels: Record<DesignTier, string> = {
  synthesis: 'Meta-analyses and systematic reviews',
  trial: 'Randomised trials',
  observational: 'Observational studies',
  expert: 'Expert consensus and reviews',
}

export const designTierShort: Record<DesignTier, [string, string]> = {
  synthesis: ['synthesis', 'syntheses'],
  trial: ['trial', 'trials'],
  observational: ['observational', 'observational'],
  expert: ['expert / review', 'expert / review'],
}

/** Darkest colour for the strongest design, so the bar reads like a hierarchy. */
export const designTierColors: Record<DesignTier, string> = {
  synthesis: 'var(--navy)',
  trial: 'var(--blue)',
  observational: 'var(--blue-light)',
  expert: 'var(--blue-pale)',
}

export const designTierOrder: DesignTier[] = ['synthesis', 'trial', 'observational', 'expert']

export function tierFor(studyType: string): DesignTier {
  const t = studyType.toLowerCase()
  if (t.includes('meta') || t.includes('systematic') || t.includes('umbrella')) return 'synthesis'
  if (t.includes('rct') || t.includes('random') || t.includes('trial')) return 'trial'
  if (t.includes('observational') || t.includes('cohort') || t.includes('cross')) return 'observational'
  return 'expert'
}

export interface EvidenceProfile {
  total: number
  counts: Record<DesignTier, number>
  newestYear: number | null
  oldestYear: number | null
  /** Share of sources published in the last 10 years, 0-1. */
  recentShare: number
}

export function buildEvidenceProfile(sources: Source[], now = new Date()): EvidenceProfile | null {
  if (sources.length === 0) return null
  const counts: Record<DesignTier, number> = { synthesis: 0, trial: 0, observational: 0, expert: 0 }
  for (const s of sources) counts[tierFor(s.studyType)]++
  const years = sources.map(s => s.year).filter((y): y is number => typeof y === 'number')
  const cutoff = now.getFullYear() - 10
  return {
    total: sources.length,
    counts,
    newestYear: years.length ? Math.max(...years) : null,
    oldestYear: years.length ? Math.min(...years) : null,
    recentShare: years.length ? years.filter(y => y >= cutoff).length / years.length : 0,
  }
}
