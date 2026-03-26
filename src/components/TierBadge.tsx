import type { Tier } from '../types/deck'

const tierColors: Record<string, string> = {
  S: 'bg-tier-s',
  A: 'bg-tier-a',
  B: 'bg-tier-b',
  C: 'bg-tier-c',
  D: 'bg-tier-d',
  'C/B': 'bg-tier-c',
  'B/C': 'bg-tier-b',
}

export default function TierBadge({ tier }: { tier: Tier }) {
  return (
    <span
      className={`${tierColors[tier] || 'bg-mtg-surface'} text-black text-xs font-bold px-2 py-0.5 rounded`}
    >
      {tier}
    </span>
  )
}
