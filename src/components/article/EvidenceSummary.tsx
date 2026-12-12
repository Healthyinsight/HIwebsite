import type { EvidenceProfile } from '@/lib/evidenceProfile'
import {
  designTierColors,
  designTierLabels,
  designTierOrder,
  designTierShort,
} from '@/lib/evidenceProfile'

type Strength = 'strong' | 'mixed' | 'early'

const strengthMeta: Record<Strength, { filled: number; label: string; hint: string }> = {
  strong: { filled: 3, label: 'Strong', hint: 'Consistent findings across several well-designed studies.' },
  mixed: { filled: 2, label: 'Mixed', hint: 'Real signal, but studies disagree on size or who it applies to.' },
  early: { filled: 1, label: 'Early', hint: 'Promising, but based on few or small studies. Expect it to change.' },
}

const eyebrow = {
  fontSize: '11px',
  fontWeight: 600,
  letterSpacing: '1.4px',
  textTransform: 'uppercase' as const,
  color: 'var(--blue)',
  margin: 0,
}

const cellLabel = {
  fontSize: '11px',
  fontWeight: 500,
  letterSpacing: '0.8px',
  textTransform: 'uppercase' as const,
  color: 'var(--muted)',
  margin: '0 0 10px',
}

/** Three-segment meter. Segments, not a percentage, because the grading is ordinal. */
function StrengthMeter({ strength }: { strength: Strength }) {
  const { filled, label } = strengthMeta[strength]
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div
        role="img"
        aria-label={`Evidence strength: ${label}, ${filled} of 3`}
        style={{ display: 'flex', gap: '4px' }}
      >
        {[0, 1, 2].map(i => (
          <span
            key={i}
            style={{
              width: '22px',
              height: '8px',
              borderRadius: '4px',
              background: i < filled ? 'var(--blue)' : 'var(--sand)',
            }}
          />
        ))}
      </div>
      <span style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontSize: '20px', color: 'var(--navy)', lineHeight: 1 }}>
        {label}
      </span>
    </div>
  )
}

function DesignBar({ profile }: { profile: EvidenceProfile }) {
  const tiers = designTierOrder.filter(t => profile.counts[t] > 0)
  return (
    <div>
      <div
        role="img"
        aria-label={tiers.map(t => `${profile.counts[t]} ${designTierLabels[t].toLowerCase()}`).join(', ')}
        style={{ display: 'flex', height: '8px', borderRadius: '4px', overflow: 'hidden', gap: '2px', marginBottom: '10px' }}
      >
        {tiers.map(t => (
          <span key={t} style={{ flex: profile.counts[t], background: designTierColors[t] }} />
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px' }}>
        {tiers.map(t => (
          <span key={t} title={designTierLabels[t]} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--navy)' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: designTierColors[t], border: '1px solid rgba(15,42,63,0.15)' }} />
            {profile.counts[t]} {designTierShort[t][profile.counts[t] === 1 ? 0 : 1]}
          </span>
        ))}
      </div>
    </div>
  )
}

/**
 * The first thing a reader sees under the header: the conclusion, how sure we
 * are, and what that rests on. Everything here is derived from article
 * metadata and the Research Library, so no per-article design work is needed.
 */
export default function EvidenceSummary({
  verdict,
  strength,
  note,
  takeaways,
  profile,
}: {
  verdict: string
  strength?: Strength
  note?: string
  takeaways?: string[]
  profile: EvidenceProfile | null
}) {
  const cells = [strength, profile].filter(Boolean).length + (profile?.newestYear ? 1 : 0)

  return (
    <section
      aria-label="Evidence summary"
      style={{
        background: 'white',
        border: '1px solid var(--sand)',
        borderRadius: '20px',
        overflow: 'hidden',
        marginBottom: '48px',
        boxShadow: '0 1px 2px rgba(15,42,63,0.04), 0 12px 32px -18px rgba(15,42,63,0.18)',
      }}
    >
      <div style={{ padding: 'clamp(22px, 5vw, 32px)' }}>
        <p style={eyebrow}>The verdict</p>
        <p
          style={{
            fontFamily: 'var(--font-serif), Georgia, serif',
            fontSize: 'clamp(1.25rem, 4.6vw, 1.6rem)',
            lineHeight: 1.3,
            color: 'var(--navy)',
            margin: '10px 0 0',
            letterSpacing: '-0.2px',
          }}
        >
          {verdict}
        </p>
      </div>

      {cells > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            borderTop: '1px solid var(--sand)',
            background: 'var(--cream)',
          }}
        >
          {strength && (
            <div style={{ padding: '20px clamp(22px, 5vw, 32px)' }}>
              <p style={cellLabel}>Evidence strength</p>
              <StrengthMeter strength={strength} />
            </div>
          )}
          {profile && (
            <div style={{ padding: '20px clamp(22px, 5vw, 32px)' }}>
              <p style={cellLabel}>What it rests on · {profile.total} {profile.total === 1 ? 'source' : 'sources'}</p>
              <DesignBar profile={profile} />
            </div>
          )}
          {profile?.newestYear && (
            <div style={{ padding: '20px clamp(22px, 5vw, 32px)' }}>
              <p style={cellLabel}>How current</p>
              <p style={{ margin: 0, fontFamily: 'var(--font-serif), Georgia, serif', fontSize: '20px', color: 'var(--navy)', lineHeight: 1 }}>
                {profile.oldestYear === profile.newestYear ? profile.newestYear : `${profile.oldestYear}–${profile.newestYear}`}
              </p>
              <p style={{ margin: '8px 0 0', fontSize: '12px', color: 'var(--muted)' }}>
                {Math.round(profile.recentShare * 100)}% from the last 10 years
              </p>
            </div>
          )}
        </div>
      )}

      {(note || (strength && strengthMeta[strength].hint)) && (
        <p style={{ margin: 0, padding: '16px clamp(22px, 5vw, 32px)', borderTop: '1px solid var(--sand)', fontSize: '14px', lineHeight: 1.6, color: '#444440', background: 'var(--cream)' }}>
          {note ?? (strength ? strengthMeta[strength].hint : '')}
        </p>
      )}

      {takeaways && takeaways.length > 0 && (
        <div style={{ padding: 'clamp(20px, 5vw, 28px) clamp(22px, 5vw, 32px)', borderTop: '1px solid var(--sand)' }}>
          <p style={{ ...eyebrow, marginBottom: '14px' }}>Key takeaways</p>
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: '12px' }}>
            {takeaways.map((t, i) => (
              <li key={i} style={{ display: 'flex', gap: '14px', alignItems: 'baseline' }}>
                <span style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontSize: '15px', color: 'var(--blue)', minWidth: '18px' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span style={{ fontSize: '15px', lineHeight: 1.6, color: '#444440' }}>{t}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}
