import type { Pillar } from '@/lib/articles'

/**
 * Decorative header art: contour lines generated from the article slug.
 * Every article gets its own pattern, in the site palette, with no image to
 * make or upload. Each pillar has its own line character so the four
 * sections read differently at a glance.
 */

function seeded(slug: string) {
  let h = 2166136261
  for (let i = 0; i < slug.length; i++) {
    h ^= slug.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return () => {
    h ^= h << 13
    h ^= h >>> 17
    h ^= h << 5
    return ((h >>> 0) % 10000) / 10000
  }
}

const pillarShape: Record<Pillar, { lines: number; amp: number; freq: number; spread: number }> = {
  motion: { lines: 16, amp: 38, freq: 2.6, spread: 22 },    // tight, energetic
  recovery: { lines: 12, amp: 22, freq: 1.2, spread: 30 },  // slow, wide swells
  nutrition: { lines: 14, amp: 30, freq: 1.8, spread: 26 },
  mindset: { lines: 10, amp: 16, freq: 0.9, spread: 36 },   // calm, sparse
}

export default function ArticleHeroArt({ slug, pillar }: { slug: string; pillar: Pillar }) {
  const rnd = seeded(slug)
  const { lines, amp, freq, spread } = pillarShape[pillar]
  const W = 800
  const H = 520
  const phase = rnd() * Math.PI * 2
  const tilt = (rnd() - 0.5) * 120
  const paths: string[] = []

  for (let l = 0; l < lines; l++) {
    const y0 = 40 + l * spread + rnd() * 6
    const a = amp * (0.6 + 0.8 * Math.sin((l / lines) * Math.PI))
    const p2 = phase + l * 0.22
    let d = ''
    for (let x = -20; x <= W + 20; x += 20) {
      const t = x / W
      const y = y0 + tilt * t + a * Math.sin(t * Math.PI * freq + p2) + a * 0.35 * Math.sin(t * Math.PI * freq * 2.3 + p2 * 1.7)
      d += `${x === -20 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)} `
    }
    paths.push(d)
  }

  // One highlighted line marks "the signal" among the noise.
  const signal = Math.floor(lines * (0.35 + rnd() * 0.3))

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    >
      <defs>
        <linearGradient id={`fade-${slug}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="0.45" stopColor="white" stopOpacity="0.6" />
          <stop offset="1" stopColor="white" stopOpacity="1" />
        </linearGradient>
        <mask id={`mask-${slug}`}>
          <rect width={W} height={H} fill={`url(#fade-${slug})`} />
        </mask>
      </defs>
      <g mask={`url(#mask-${slug})`} fill="none" strokeLinecap="round">
        {paths.map((d, i) => (
          <path
            key={i}
            d={d}
            stroke={i === signal ? 'var(--blue-pale)' : 'white'}
            strokeOpacity={i === signal ? 0.9 : 0.13}
            strokeWidth={i === signal ? 2 : 1}
          />
        ))}
      </g>
    </svg>
  )
}
