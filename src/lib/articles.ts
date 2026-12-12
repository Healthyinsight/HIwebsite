export type Pillar = 'motion' | 'nutrition' | 'recovery' | 'mindset'
export type ArticleFormat = 'guide' | 'protocol' | 'myth-bust' | 'review' | 'checklist'

export interface ArticleMeta {
  slug: string
  title: string
  excerpt: string
  pillar: Pillar
  format: ArticleFormat
  level?: number
  readingTime: string
  publishedAt: string
  /** CMS `Last Reviewed Date`. Absent when the article has not been re-reviewed since publication. */
  lastReviewed?: string
  featured?: boolean
  tldr?: string[]
  evidenceStrength?: 'strong' | 'mixed' | 'early'
  evidenceNote?: string
  /**
   * One-sentence conclusion shown as "The verdict" at the top of the article.
   * Falls back to the first TL;DR bullet, then the excerpt.
   */
  verdict?: string
  /**
   * Optional header illustration (path under /public). Follows the hero style
   * guide in docs/article-design.md. Without it the header draws generated
   * contour art from the slug.
   */
  heroImage?: { src: string; alt: string }
  /**
   * Canonical full article on the publication host. Used when local MDX is missing or empty.
   * Set explicitly to override the default `https://healthyinsight.beehiiv.com/articles/{slug}`.
   */
  externalArticleUrl?: string
}

import { resolveReadingTime } from './readingTime'

const PUBLICATION_ARCHIVE_BASE = 'https://healthyinsight.beehiiv.com/articles' as const

const articleSeeds: ArticleMeta[] = [
  {
    slug: 'fuel-during-training',
    verdict: 'Carbs during training only pay off in sessions longer than about 60 minutes; for anything shorter, water is enough.',
    title: 'Fuel During Training: When You Need Carbs and How to Avoid Energy Crashes',
    excerpt: 'The evidence on intra-workout nutrition. When carbohydrates actually matter, and when they don\'t.',
    pillar: 'nutrition',
    format: 'guide',
    level: 1, // Notion Articles DB: HI Level = Level 1, Trail = Fueling Mastery.
    readingTime: '13 min',
    publishedAt: '2026-03-01',
    featured: true,
    evidenceStrength: 'strong',
    evidenceNote: 'Multiple RCTs confirm carbohydrate timing benefits for sessions over 60 minutes; shorter sessions show no significant benefit.',
    tldr: [
      'Carbohydrates during training only meaningfully help sessions lasting 60+ minutes.',
      'For sessions under 60 min, water is sufficient for most people.',
      'Aim for 30–60g of fast-digesting carbs per hour during long efforts.',
      'Protein intake during training does not improve performance but aids recovery.',
      'Experiment in training, never try new fueling strategies on race day.',
    ],
  },
  {
    slug: 'race-day-nutrition',
    verdict: 'Most race-day crashes are a fueling shortfall, not a fitness problem: plan your carbs per hour and take them by the clock.',
    title: 'Race Day Nutrition: What the Research Recommends',
    excerpt: 'A complete, research-backed guide to race day nutrition for endurance athletes: how to carb load, what to eat for breakfast, and how to fuel mid-race.',
    pillar: 'nutrition',
    format: 'guide',
    level: 2,
    readingTime: '7 min',
    publishedAt: '2026-06-30',
    evidenceStrength: 'strong',
    evidenceNote: 'Carbohydrate dose-response for endurance events is well-established across multiple reviews and position stands; the race-day under-consumption gap is consistently observed but rests on fewer studies.',
    tldr: [
      'Carb-load 10-12g of carbohydrate per kg of body weight per day for 36-48 hours before the race.',
      'Eat 100g+ of low-fiber, easily digestible carbs 2-4 hours before the start.',
      'Take in 30-60g of carbs per hour for events of 1-2.5 hours, 60-90g per hour (glucose-fructose mix) beyond that.',
      'Athletes under-consume their own fueling plan by 16-17% on average, fuel by the clock, not by feel.',
      'Never test new fueling products or strategies on race day; rehearse the full plan in training.',
    ],
  },
  {
    slug: 'fitness-recovery-what-works',
    verdict: 'Recovery has a clear order: sleep, fuel and load management first; gadgets like ice baths and compression come last.',
    title: 'Fitness Recovery: What Works vs What\'s Hype',
    excerpt: 'The evidence points to a clear recovery order. Sleep. Fuel. Load. Stress. Tools. Most "recovery hacks" sit lower than you might think.',
    pillar: 'recovery',
    format: 'review',
    level: 2,
    readingTime: '11 min',
    publishedAt: '2025-12-22',
    lastReviewed: '2025-12-22',
    evidenceStrength: 'strong',
    evidenceNote: 'Hierarchy of recovery interventions is well-supported; gadget-based tools (ice baths, compression) show modest and inconsistent effects.',
    tldr: [
      'Sleep is the single highest-leverage recovery tool, no gadget comes close.',
      'Fueling within 2 hours post-session meaningfully accelerates muscle repair.',
      'Training load management prevents the fatigue that recovery tools try to fix.',
      'Ice baths blunt adaptation when used after strength sessions, use sparingly.',
      'Most recovery gadgets are tier-4 tools, not tier-1.',
    ],
  },
  {
    slug: 'intermediate-strength-training',
    verdict: 'Past the beginner stage, progress comes from planning volume and intensity in blocks and deloading on purpose, not from trying harder.',
    title: 'Intermediate Strength Training: Optimize Your Training Variables',
    excerpt: 'Once the basics are solid, the variables that drive further progress become more nuanced. Evidence-based guidance for the intermediate lifter.',
    pillar: 'motion',
    format: 'guide',
    level: 3,
    readingTime: '16 min',
    publishedAt: '2025-12-14',
    evidenceStrength: 'strong',
    evidenceNote: 'Progressive overload and volume manipulation are among the most replicated findings in strength training research.',
  },
  {
    slug: 'advanced-strength-programming-blocks-fatigue-deloads',
    verdict: 'Give each training block one job, track a few fatigue signals, and deload before performance drops rather than after.',
    title: 'Advanced Strength Programming: Blocks, Fatigue, and Deloads',
    excerpt:
      'Block periodization, fatigue signals, and proactive deloads: how to organize training so volume builds capacity, intensity expresses strength, and you peak instead of burning out.',
    pillar: 'motion',
    format: 'guide',
    level: 4,
    readingTime: '11 min',
    publishedAt: '2025-12-19',
    evidenceStrength: 'mixed',
    evidenceNote:
      'Block structure and deloads are standard in applied strength coaching; optimal sequencing for every individual has less RCT evidence than foundational overload principles.',
    tldr: [
      'Match exercise selection to the competition lift and your weakest link: then protect quality on those lifts.',
      'Run accumulation → intensification → realization blocks, each with one primary job.',
      'Track a few fatigue signals (performance, bar speed, soreness, sleep, readiness), when several drift, adjust.',
      'Deload proactively (~40–50% fewer sets or reduced load) before performance collapses.',
      'Progress one variable per block (load, reps, or sets) so you know what worked.',
    ],
  },
  {
    slug: 'sleep-extension-performance-protocols',
    verdict: 'Sleeping longer improved sprint speed, reaction time and mood in a small Stanford study; promising, but based on 11 players.',
    title: 'Sleep Extension and Performance Protocols: A Deep Dive',
    excerpt: 'The science of sleep extension for athletes. What the Stanford basketball study actually showed and how to apply it.',
    pillar: 'recovery',
    format: 'protocol',
    level: 5,
    readingTime: '30 min',
    publishedAt: '2025-12-13',
    evidenceStrength: 'mixed',
    evidenceNote: 'The Stanford basketball study is compelling but small (n=11). Replication across sports and populations is limited.',
    tldr: [
      'Sleep extension (9–10 hrs) improved sprint times, reaction time, and mood in the Stanford study.',
      'Benefits are most pronounced for athletes currently sleeping under 8 hours.',
      'Even 30 minutes of additional sleep produces measurable performance improvements.',
      'Consistent schedule matters as much as total duration.',
      'Napping (20–30 min) can partially compensate for short nights before competition.',
    ],
  },
  {
    slug: 'managing-sleep-around-competition',
    verdict: 'The 2-3 nights before a race matter more than the night before, so bank sleep early and plan travel around your body clock.',
    title: 'Managing Sleep Around Competition and Travel',
    excerpt: 'Travel disrupts sleep. Competition nerves disrupt sleep. Here\'s what the evidence says about managing both.',
    pillar: 'recovery',
    format: 'guide',
    level: 3,
    readingTime: '13 min',
    publishedAt: '2025-12-11',
    evidenceStrength: 'mixed',
    evidenceNote: 'Competition-eve sleep disruption is well-documented; intervention strategies have less rigorous evidence but are widely applied.',
  },
  {
    slug: 'sleep-quality-optimization',
    verdict: 'How you sleep matters as much as how long: temperature, light and timing are the well-replicated levers for better sleep quality.',
    title: 'Sleep Quality Optimization: Beyond Duration',
    excerpt: 'Seven hours of poor sleep isn\'t equivalent to seven hours of quality sleep. The evidence on what actually improves sleep architecture.',
    pillar: 'recovery',
    format: 'guide',
    level: 4,
    readingTime: '19 min',
    publishedAt: '2025-12-07',
    evidenceStrength: 'strong',
    evidenceNote: 'Sleep architecture research is robust; interventions like temperature, light, and timing are well-replicated across large cohorts.',
  },
  {
    slug: 'sleep-and-recovery-guide-for-athletes',
    verdict: 'Protect sleep with a caffeine cutoff, sensible training times and a stable pre-race week; read HRV as a trend, not a nightly score.',
    title: 'Sleep and Recovery: A Guide for Athletes',
    excerpt:
      'Practical sleep strategies for athletes: managing training schedules, travel, competition stress, and recovery monitoring.',
    pillar: 'recovery',
    format: 'guide',
    level: 2,
    readingTime: '15 min',
    publishedAt: '2025-12-14',
    evidenceStrength: 'mixed',
    evidenceNote:
      'Caffeine timing, light exposure, and training scheduling are well supported; jet lag tactics and wearable/HRV rules blend consensus guidance with smaller or field-based evidence.',
    tldr: [
      'Set a caffeine cutoff about 8–9 hours before bed and watch hidden caffeine in pre-workouts.',
      'Protect sleep by avoiding late high-intensity sessions when you can; midday training often pairs best with sleep quality.',
      'For travel, shift sleep gradually pre-flight and use morning vs evening light strategically after arrival.',
      'Pre-competition: keep the week stable; sleep quality across the prior 2–3 nights matters more than only the night before.',
      'Use overnight HRV as a trend against a rolling baseline, not nightly tracker perfectionism.',
      'When napping, ~20 minutes is usually the safest default; the 30–60 minute window is often the groggiest.',
    ],
  },
  {
    slug: 'sleep-for-performance',
    verdict: 'Seven to nine hours a night is the evidence-based target, and getting more of it is the cheapest performance gain available.',
    title: 'Sleep for Performance',
    excerpt: 'Discover why 7-9 hours of sleep is critical for athletic performance. Evidence-based strategies to optimize sleep and boost recovery.',
    pillar: 'recovery',
    format: 'guide',
    level: 1,
    readingTime: '13 min',
    publishedAt: '2025-12-03',
    evidenceStrength: 'strong',
    evidenceNote: 'The relationship between sleep duration and performance is one of the most robust in sports science.',
    tldr: [
      '7–9 hours is the evidence-based target for most adults; athletes likely need the upper end.',
      'Sleep debt accumulates, you cannot fully recover from a week of short nights in one weekend.',
      'Consistent wake time is more important than consistent bedtime.',
      'Cool, dark, and quiet: the three environmental factors with the most evidence.',
      'Avoid caffeine within 6 hours of sleep. Its half-life is longer than most people think.',
    ],
  },
  {
    slug: 'strength-training-for-beginners',
    verdict: 'Beginners progress fastest of anyone: 2-3 full-body sessions a week of compound lifts, adding reps or weight over time, is enough.',
    title: 'Strength Training for Beginners',
    excerpt: 'Evidence-based foundations for building strength. Volume, intensity, frequency, and progression, what the research actually shows for beginners.',
    pillar: 'motion',
    format: 'guide',
    level: 1,
    readingTime: '20 min',
    publishedAt: '2025-11-12',
    featured: true,
    evidenceStrength: 'strong',
    evidenceNote: 'Beginner adaptations to resistance training are among the most studied phenomena in exercise science, with very consistent findings.',
    tldr: [
      'Beginners gain strength faster than anyone else: the "newbie gains" are real and well-documented.',
      '2–3 sessions per week is optimal for beginners; more doesn\'t mean faster progress.',
      'Focus on compound movements (squat, deadlift, press, row) for maximum return on time.',
      'Progressive overload, adding reps or weight over time: it is the only mechanism that drives continued gains.',
      'Technique first: a lighter weight with good form builds strength faster than heavy weight with poor form.',
    ],
  },
  {
    slug: 'strength-progression-5-steps-to-sustainable-gains',
    verdict: 'Change one variable at a time, keep a few reps in reserve, and log every session so you know what actually worked.',
    title: 'Strength Progression: 5 Steps to Sustainable Gains',
    excerpt:
      'How to progress load, reps, and sets without burning out: one progression lane at a time, RIR on big lifts, simple logging, and proactive deloads.',
    pillar: 'motion',
    format: 'guide',
    level: 2,
    readingTime: '14 min',
    publishedAt: '2025-11-18',
    lastReviewed: '2025-10-22',
    evidenceStrength: 'strong',
    evidenceNote:
      'Progressive overload, volume thresholds, and autoregulated effort (RIR) are among the most replicated principles in resistance training research.',
    tldr: [
      'Progress one variable at a time: load or reps: not both in the same week.',
      'On main lifts, leave ~2–4 reps in reserve most of the time for sustainable gains.',
      'Aim for ~12–20 sets per muscle group per week across 3–4 sessions.',
      'Deload every 4–6 weeks or when recovery signals slip (~40–50% volume cut or ~30% load reduction).',
      'Log sets × reps × load (plus RIR) so you know what actually moved the needle.',
    ],
  },
  {
    slug: 'build-your-running-base-8-12-weeks-to-sustainable-speed',
    verdict: 'Build speed by keeping about 80% of your running easy, increasing volume gradually, and adding two strength sessions a week.',
    title: 'Build Your Running Base: 8–12 Weeks to Sustainable Speed',
    excerpt:
      'Build a strong aerobic base in 8–12 weeks with the right mix of low-intensity running, strength work, and recovery.',
    pillar: 'motion',
    format: 'guide',
    level: 1,
    readingTime: '14 min',
    publishedAt: '2025-10-14',
    lastReviewed: '2025-10-22',
    evidenceStrength: 'strong',
    evidenceNote:
      'Polarized intensity distribution, conservative volume progression, and heavy strength training for runners are well supported in systematic reviews and cohort data.',
    tldr: [
      'Keep ~80% of running easy (Zone 1–2); use true quality sparingly for the remaining ~20%.',
      'Progress total weekly volume by about 10% per week; deload every 4th week (~20–30% less time).',
      'Two full-body strength sessions weekly support economy and injury resilience.',
      'After 8–12 weeks, you can shift slightly toward VO₂-style intervals while keeping one long easy run.',
      'Prioritize 7–9 hours sleep: adaptation happens in recovery, not only in the session.',
    ],
  },
  {
    slug: 'strength-for-runners',
    verdict: 'Heavy strength training twice a week makes trained runners more economical, with gains showing within 6-10 weeks.',
    title: 'Strength for Runners: 5 Exercises for Running Economy and Durability',
    excerpt: 'Strength training makes you a better runner. The evidence on which exercises actually improve running economy and reduce injury risk.',
    pillar: 'motion',
    format: 'protocol',
    level: 2,
    readingTime: '11 min',
    publishedAt: '2025-11-06',
    evidenceStrength: 'strong',
    evidenceNote: 'Heavy strength training improving running economy is well-replicated; the 5 exercises are chosen based on biomechanical specificity to running.',
    tldr: [
      'Heavy strength training (≥80% 1RM) improves running economy by 2–8% in trained runners.',
      'The 5 key exercises: single-leg press, Romanian deadlift, hip thrust, calf raise, step-up.',
      '2× per week is sufficient, more does not produce additional running economy gains.',
      'Plyometric work (box jumps, bounding) complements heavy lifting for stiffness and speed.',
      'Gains appear within 6–10 weeks; most studies run 8–12 weeks to show significant effects.',
    ],
  },
  {
    slug: 'zone-2-reality-check',
    verdict: 'Most people doing "Zone 2" are training harder than they think; if you cannot speak in full sentences, slow down.',
    title: 'Zone 2 Reality Check: The Myth-Buster Checklist',
    excerpt: 'Everyone talks about Zone 2. Most people don\'t actually train in it. A research-backed checklist to verify your Zone 2 training is what you think it is.',
    pillar: 'motion',
    format: 'myth-bust',
    level: 2,
    readingTime: '8 min',
    publishedAt: '2025-11-05',
    evidenceStrength: 'strong',
    evidenceNote: 'Zone 2 training benefits are well-established; the common misconceptions addressed here are directly contradicted by lactate threshold research.',
    tldr: [
      'True Zone 2 is harder than most people think, many train at Zone 3 while believing it\'s Zone 2.',
      'The "talk test" (full sentences, slightly labored) is a reliable low-tech Zone 2 marker.',
      'Heart rate zones vary by individual: generic %HRmax formulas are imprecise.',
      '80% of your training volume should be Zone 2 (polarized model) for endurance athletes.',
      'Zone 2 is not slow: it\'s specific. Pace is irrelevant; metabolic state is what matters.',
    ],
  },
  {
    slug: 'vo2max-physiological-mechanisms',
    verdict: 'Your VO₂ max ceiling is often set by how well your muscles use oxygen, not by how much your heart delivers.',
    title: 'VO2 Max: Physiological Mechanisms and Research Frontiers',
    excerpt: 'A deep dive into the physiology of VO2 max. What limits it, how it adapts, and what cutting-edge research reveals about its ceiling.',
    pillar: 'motion',
    format: 'review',
    level: 4,
    readingTime: '22 min',
    publishedAt: '2025-10-29',
    evidenceStrength: 'strong',
    evidenceNote: 'The central vs. peripheral limitation debate is well-researched; stroke volume and mitochondrial density data are from large, replicated studies.',
  },
  {
    slug: 'vo2max-training-advanced-protocols',
    verdict: 'Once early VO₂ max gains stall, vary intervals and train in planned blocks: different on purpose, not harder forever.',
    title: 'VO2 Max Training: Advanced Protocols and Periodization',
    excerpt: 'Advanced interval structures, block periodization, and how to sequence VO2 max training within a full program.',
    pillar: 'motion',
    format: 'protocol',
    level: 4,
    readingTime: '16 min',
    publishedAt: '2025-10-28',
    evidenceStrength: 'mixed',
    evidenceNote: 'Interval structures are well-studied; optimal periodization sequencing has fewer RCTs and more observational data from elite sport.',
  },
  {
    slug: 'vo2-max-why-this-number-predicts-longevity',
    verdict: 'Higher aerobic fitness is consistently linked to longer life, and most people can raise it within weeks with mostly easy training plus some hard intervals.',
    title: 'VO₂ Max: Why This Number Predicts How Long You\'ll Live',
    excerpt:
      'What VO₂ max measures, why it tracks longevity and performance, and how to start improving it with simple cardio and one weekly hard session.',
    pillar: 'motion',
    format: 'guide',
    level: 1,
    readingTime: '9 min',
    publishedAt: '2025-10-20',
    lastReviewed: '2025-10-22',
    evidenceStrength: 'strong',
    evidenceNote:
      'Cardiorespiratory fitness and mortality links are supported by very large meta-analyses and cohorts; effect sizes depend on fitness classification and confounding adjustment.',
    tldr: [
      'VO₂ max reflects how much oxygen you can use during hard effort, a practical marker of heart–lung–muscle fitness.',
      'Higher fitness is consistently associated with lower all-cause mortality in population studies.',
      'Most beginners can raise VO₂ max meaningfully within weeks by combining mostly easy aerobic work with a small dose of hard intervals.',
      'You can start without lab testing: build a repeatable easy baseline, then add one interval session per week.',
      'Small improvements add up; consistency matters more than gadget precision.',
    ],
  },
  {
    slug: 'how-to-improve-vo2max-12-week-plan',
    verdict: 'With mostly easy running plus one or two hard interval sessions a week, VO₂ max can rise 5-15% in 12 weeks.',
    title: 'How to Improve Your VO2 Max: The 12-Week Plan',
    excerpt: 'A structured 12-week plan to meaningfully improve your VO2 max. Built on the evidence for training frequency, intensity distribution, and progression.',
    pillar: 'motion',
    format: 'protocol',
    level: 2,
    readingTime: '11 min',
    publishedAt: '2025-10-20',
    lastReviewed: '2025-10-22',
    featured: true,
    evidenceStrength: 'strong',
    evidenceNote: 'VO2 max improvements of 5–15% over 12 weeks are well-documented with the polarized training approach used in this plan.',
    tldr: [
      'VO2 max can improve 5–15% in 12 weeks with the right training structure.',
      'Use 80/20: 80% easy aerobic work (Zone 2), 20% high-intensity intervals (Zone 4–5).',
      'The key interval session: 4–6 × 4 minutes at 90–95% HRmax with equal recovery.',
      'Consistency beats intensity, missing sessions loses more than reducing intensity.',
      'Test at week 0, 6, and 12 to track progress (time trial or lab test).',
    ],
  },
  {
    slug: 'vo2-max-4x4-intervals-evidence-based-protocol',
    verdict: 'Four 4-minute intervals at 90-95% of max heart rate is the most replicated session for raising VO₂ max.',
    title: 'VO₂ Max with 4×4 Intervals: The Evidence-Based Protocol',
    excerpt: 'The most researched protocol for raising your aerobic ceiling. How 4-minute intervals at 90–95% max HR force cardiac adaptation and why the duration is critical.',
    pillar: 'motion',
    format: 'protocol',
    level: 3,
    readingTime: '10 min',
    publishedAt: '2026-05-27',
    evidenceStrength: 'strong',
    evidenceNote: 'The 4x4 interval protocol is among the most replicated HIIT structures in exercise science, with consistent VO₂ max improvements of 5–10% over 8-week blocks.',
    tldr: [
      'The 4x4 protocol (4 min work / 3 min recovery × 4 rounds) is the gold standard for raising VO₂ max.',
      'Work intervals must reach 90–95% max HR. Below that, the cardiac stimulus is insufficient.',
      'Active (not passive) recovery keeps lactate clearing and prepares you for the next round.',
      'Stroke volume adaptation is the primary mechanism, not muscular changes.',
      'Run 4x4 blocks for 4–6 weeks, then return to base training, do not run them year-round.',
    ],
  },
  {
    slug: 'progressive-overload-science-based-methods',
    verdict: 'Keep making progress by adding reps before weight, in small steps, and judging progress over weeks rather than single workouts.',
    title: 'The Complete Guide to Progressive Overload: Science-Based Methods',
    excerpt: 'The fundamental law of physical adaptation. How to systematically increase load, reps, and volume to keep making progress without hitting a plateau.',
    pillar: 'motion',
    format: 'guide',
    level: 2,
    readingTime: '10 min',
    publishedAt: '2026-05-27',
    evidenceStrength: 'strong',
    evidenceNote: 'Progressive overload is one of the most replicated principles in resistance training research; RPE-based autoregulation is well-validated across experience levels.',
    tldr: [
      'Progress reps before weight, only add load when you can complete the full rep range cleanly.',
      'Use micro-loading (0.5 kg increments) for sustainable, injury-free progression.',
      'Autoregulate with RPE 7–8 to match training intensity to your daily readiness.',
      'Volume (sets × reps) is as important as load: adding a set counts as overload.',
      'Advanced lifters cannot progress every session, think in weeks, not workouts.',
    ],
  },
  {
    slug: 'group-training-run-clubs-science',
    verdict: 'Running with others makes the same pace feel easier; use groups for hard or long sessions and run recovery days alone.',
    title: 'The Science of Group Training: Why Run Clubs Make You Faster',
    excerpt: 'Social facilitation is a proven physiological phenomenon. Running with others lowers your RPE and lets you run faster at the same perceived effort.',
    pillar: 'motion',
    format: 'review',
    level: 2,
    readingTime: '9 min',
    publishedAt: '2026-05-27',
    evidenceStrength: 'mixed',
    evidenceNote: 'Social facilitation effects on endurance are well-documented; individual variation is high and most studies are short-term or lab-based.',
    tldr: [
      'Running with others lowers your Rate of Perceived Exertion, the same pace feels easier.',
      'Both passive presence (someone nearby) and active encouragement improve performance.',
      'Use group runs for hard or long sessions; keep recovery runs solo to avoid pace drift.',
      'Offloading pacing decisions to a pacer saves cognitive energy, which directly reduces fatigue.',
      'Never skip water stops or gels to keep up with the group, fuel your own race.',
    ],
  },
  {
    slug: 'advanced-fueling-glucose-fructose-gut-training',
    verdict: 'Mixing glucose with fructose and training your gut lets you absorb far more than 60 g of carbs an hour without GI distress.',
    title: 'Advanced Fueling: Glucose-Fructose Ratios and Gut Training',
    excerpt: 'Why your gut limits carbohydrate absorption to 60g/hr on glucose alone, and how combining fructose and gut training unlocks 90–120g/hr without GI distress.',
    pillar: 'nutrition',
    format: 'guide',
    level: 3,
    readingTime: '11 min',
    publishedAt: '2026-05-27',
    evidenceStrength: 'strong',
    evidenceNote: 'Glucose-fructose co-ingestion and intestinal transporter saturation are well-established; gut training evidence is newer but consistent across studies.',
    tldr: [
      'Glucose alone maxes out SGLT1 transporters at ~60g/hr, beyond that, GI distress follows.',
      'Adding fructose activates a second pathway (GLUT5), allowing 90–120g/hr absorption.',
      'The 2:1 glucose-to-fructose ratio works for most events; 1:0.8 is optimal for 3+ hour efforts.',
      'Gut training, practicing high carb intake in training, physically increases transporter density.',
      'Start at 50g/hr 6–8 weeks out and build by 10g/week; never test new fueling on race day.',
    ],
  },
  {
    slug: 'set-goals-that-last-smart-goals-lasting-motivation',
    verdict: 'Pair one outcome goal with two process goals you control, plan for obstacles, and give a new routine at least four weeks.',
    title: 'Set Goals That Last: A Guide to SMART Goals and Lasting Motivation',
    excerpt:
      'Build sustainable habits with evidence-based goal-setting strategies that work long-term.',
    pillar: 'mindset',
    format: 'guide',
    level: 2,
    readingTime: '15 min',
    publishedAt: '2025-10-06',
    evidenceStrength: 'strong',
    evidenceNote:
      'Implementation intentions and SMART-style specificity are supported by large meta-analyses and goal-setting theory; exact adherence percentages vary by population and measurement.',
    tldr: [
      'Pair one outcome goal with two concrete process goals you control day to day.',
      'Make process goals SMART, then add if–then plans for likely obstacles.',
      'Track weekly process completion (aim for ~80%+) and review for small tweaks: not wholesale resets.',
      'Celebrate completed sessions; identity-based framing (“I am a runner”) helps you return after misses.',
      'Give a new structure at least ~4 weeks before major changes: habits form on a long tail.',
    ],
  },
]

export const articles: ArticleMeta[] = articleSeeds.map(article => ({
  ...article,
  // Reading time comes from the body, never from the stored field. See M4.
  readingTime: resolveReadingTime(article.slug, article.readingTime),
  externalArticleUrl:
    article.externalArticleUrl ?? `${PUBLICATION_ARCHIVE_BASE}/${article.slug}`,
}))

export function getArticlesByPillar(pillar: Pillar) {
  return articles.filter(a => a.pillar === pillar)
}

export function getLatestArticles(count = 6) {
  return [...articles]
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, count)
}

export function getArticlesByFormat(format: ArticleFormat) {
  return articles.filter(a => a.format === format)
}

export function getFeaturedArticles() {
  return articles.filter(a => a.featured === true)
}

// ── Dynamic MDX helpers (used by next-mdx-remote v6 integration) ─────────────

export function getAllArticles(): ArticleMeta[] {
  return articles
}

export function getArticleBySlug(slug: string): ArticleMeta | undefined {
  return articles.find(a => a.slug === slug)
}

// ── Async helpers (Notion-backed, falls back to seeds) ───────────────────────

import { cache } from 'react'
import { fetchNotionArticles } from './articles-notion'

/** True for a value the CMS simply has not filled in. */
function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}

/**
 * Overlays a Notion row on its seed, field by field.
 *
 * A wholesale replace would let an unfilled CMS field blank out real content:
 * most rows in the Articles DB have no Description, TL;DR or Evidence Note, so
 * the moment `Slug` gets filled in, those articles would lose their excerpt and
 * TL;DR on the site. Notion wins only where Notion actually has a value.
 */
function mergeOverSeed(notion: ArticleMeta, seed: ArticleMeta | undefined): ArticleMeta {
  if (!seed) return notion
  const merged = { ...seed }
  for (const [key, value] of Object.entries(notion)) {
    if (!isEmpty(value)) {
      (merged as Record<string, unknown>)[key] = value
    }
  }
  return merged
}

export const getArticles = cache(async (): Promise<ArticleMeta[]> => {
  const notionArticles = await fetchNotionArticles()
  if (notionArticles.length === 0) return articles

  const seedBySlug  = new Map(articleSeeds.map(a => [a.slug, a]))
  const notionSlugs = new Set(notionArticles.map(a => a.slug))
  const seedsOnly   = articles.filter(a => !notionSlugs.has(a.slug))

  return [
    ...notionArticles.map(a => {
      const merged = mergeOverSeed(a, seedBySlug.get(a.slug))
      return {
        ...merged,
        readingTime: resolveReadingTime(merged.slug, merged.readingTime),
        externalArticleUrl: merged.externalArticleUrl ?? `${PUBLICATION_ARCHIVE_BASE}/${merged.slug}`,
      }
    }),
    ...seedsOnly,
  ]
})

export async function getArticlesByPillarAsync(pillar: Pillar): Promise<ArticleMeta[]> {
  return (await getArticles()).filter(a => a.pillar === pillar)
}

export async function getLatestArticlesAsync(count = 6): Promise<ArticleMeta[]> {
  return (await getArticles())
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, count)
}

export async function getArticlesByFormatAsync(format: ArticleFormat): Promise<ArticleMeta[]> {
  return (await getArticles()).filter(a => a.format === format)
}
