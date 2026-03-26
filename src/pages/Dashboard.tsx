import { useState } from 'react'
import { useDeckStore } from '../hooks/useDeckStore'
import DeckCard from '../components/DeckCard'
import type { Tier } from '../types/deck'

const tierOrder: Tier[] = ['S', 'A', 'B', 'B/C', 'C/B', 'C', 'D']

export default function Dashboard() {
  const { decks, sets } = useDeckStore()
  const [filter, setFilter] = useState<'all' | 'built' | 'want'>('built')
  const [tierFilter, setTierFilter] = useState<Tier | 'all'>('all')
  const [search, setSearch] = useState('')

  const filtered = decks
    .filter(d => {
      if (filter === 'built') return !d.isWantToBuild
      if (filter === 'want') return d.isWantToBuild
      return true
    })
    .filter(d => tierFilter === 'all' || d.tier === tierFilter)
    .filter(d => d.commanderName.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const ai = tierOrder.indexOf(a.tier)
      const bi = tierOrder.indexOf(b.tier)
      if (ai !== bi) return ai - bi
      return a.commanderName.localeCompare(b.commanderName)
    })

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <input
          type="text"
          placeholder="Search decks..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="bg-mtg-surface border border-mtg-surface-light rounded-lg px-3 py-2 text-sm text-mtg-text placeholder:text-mtg-text-dim focus:outline-none focus:border-mtg-accent w-60"
        />

        <div className="flex gap-1">
          {(['built', 'want', 'all'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                filter === f
                  ? 'bg-mtg-accent text-white'
                  : 'bg-mtg-surface text-mtg-text-dim hover:bg-mtg-surface-light'
              }`}
            >
              {f === 'built' ? 'Built' : f === 'want' ? 'Want to Build' : 'All'}
            </button>
          ))}
        </div>

        <div className="flex gap-1">
          <button
            onClick={() => setTierFilter('all')}
            className={`px-2 py-1 text-xs rounded ${
              tierFilter === 'all' ? 'bg-mtg-accent text-white' : 'bg-mtg-surface text-mtg-text-dim'
            }`}
          >
            All Tiers
          </button>
          {tierOrder.map(t => (
            <button
              key={t}
              onClick={() => setTierFilter(t)}
              className={`px-2 py-1 text-xs rounded ${
                tierFilter === t ? 'bg-mtg-accent text-white' : 'bg-mtg-surface text-mtg-text-dim'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="text-sm text-mtg-text-dim mb-4">
        {filtered.length} deck{filtered.length !== 1 ? 's' : ''}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map(deck => (
          <DeckCard key={deck.id} deck={deck} sets={sets} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center text-mtg-text-dim py-12">
          No decks match your filters.
        </div>
      )}
    </div>
  )
}
