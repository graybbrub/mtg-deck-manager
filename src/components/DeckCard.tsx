import { Link } from 'react-router-dom'
import { ExternalLink, Calendar } from 'lucide-react'
import type { Deck, MtgSet } from '../types/deck'
import TierBadge from './TierBadge'
import { countNewSetsSince } from '../utils/scryfall'

interface Props {
  deck: Deck
  sets: MtgSet[]
}

export default function DeckCard({ deck, sets }: Props) {
  const newSets = deck.paperLastUpdated ? countNewSetsSince(sets, deck.paperLastUpdated) : 0

  return (
    <Link
      to={`/deck/${deck.id}`}
      className="bg-mtg-surface rounded-xl p-4 hover:bg-mtg-surface-light transition-colors border border-transparent hover:border-mtg-accent/30 block"
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-lg text-mtg-text leading-tight">
          {deck.commanderName}
        </h3>
        <TierBadge tier={deck.tier} />
      </div>

      {deck.themes.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {deck.themes.slice(0, 3).map(t => (
            <span key={t} className="text-xs bg-mtg-dark text-mtg-text-dim px-2 py-0.5 rounded">
              {t}
            </span>
          ))}
          {deck.themes.length > 3 && (
            <span className="text-xs text-mtg-text-dim">+{deck.themes.length - 3}</span>
          )}
        </div>
      )}

      <div className="flex items-center gap-3 text-xs text-mtg-text-dim">
        {deck.paperLastUpdated && (
          <span className="flex items-center gap-1">
            <Calendar size={12} />
            Updated {new Date(deck.paperLastUpdated).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </span>
        )}
        {newSets > 0 && (
          <span className="text-mtg-gold font-medium">
            {newSets} new set{newSets > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {deck.moxfieldUrl && (
        <div className="mt-2 flex items-center gap-1 text-xs text-mtg-accent-light">
          <ExternalLink size={11} />
          Moxfield
        </div>
      )}

      {deck.wishlist.length > 0 && (
        <div className="mt-1 text-xs text-mtg-gold">
          {deck.wishlist.length} card{deck.wishlist.length > 1 ? 's' : ''} on wishlist
        </div>
      )}
    </Link>
  )
}
