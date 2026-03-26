import { useState, useRef } from 'react'
import { Search, Plus, X } from 'lucide-react'
import { searchCards, getCardImageUrl } from '../utils/scryfall'
import { useDeckStore } from '../hooks/useDeckStore'
import type { ScryfallCard } from '../types/deck'

interface Props {
  deckId: string
  onClose: () => void
}

export default function CardSearch({ deckId, onClose }: Props) {
  const { addToWishlist, decks } = useDeckStore()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ScryfallCard[]>([])
  const [loading, setLoading] = useState(false)
  const [noteInput, setNoteInput] = useState<Record<string, string>>({})
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null)

  const deck = decks.find(d => d.id === deckId)

  const handleSearch = (value: string) => {
    setQuery(value)
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (value.length < 2) {
      setResults([])
      return
    }
    timeoutRef.current = setTimeout(async () => {
      setLoading(true)
      const cards = await searchCards(value)
      setResults(cards.slice(0, 20))
      setLoading(false)
    }, 400)
  }

  const handleAdd = (card: ScryfallCard) => {
    const alreadyOnList = deck?.wishlist.some(w => w.scryfallId === card.id)
    if (alreadyOnList) return

    addToWishlist(deckId, {
      id: Date.now().toString(),
      name: card.name,
      scryfallId: card.id,
      imageUrl: getCardImageUrl(card),
      price: card.prices?.usd || undefined,
      addedDate: new Date().toISOString().split('T')[0],
      notes: noteInput[card.id] || undefined,
    })
  }

  return (
    <div className="bg-mtg-dark rounded-xl p-4 border border-mtg-surface-light">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-mtg-text">Search Scryfall</h3>
        <button onClick={onClose} className="text-mtg-text-dim hover:text-mtg-text">
          <X size={16} />
        </button>
      </div>

      <div className="relative mb-3">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mtg-text-dim" />
        <input
          type="text"
          value={query}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search for a Magic card..."
          className="w-full bg-mtg-surface border border-mtg-surface-light rounded-lg pl-8 pr-3 py-2 text-sm text-mtg-text placeholder:text-mtg-text-dim focus:outline-none focus:border-mtg-accent"
          autoFocus
        />
      </div>

      {loading && <div className="text-sm text-mtg-text-dim py-2">Searching...</div>}

      <div className="max-h-96 overflow-y-auto space-y-2">
        {results.map(card => {
          const imageUrl = getCardImageUrl(card)
          const alreadyOnList = deck?.wishlist.some(w => w.scryfallId === card.id)
          return (
            <div key={card.id} className="flex gap-3 bg-mtg-surface rounded-lg p-2 items-start">
              {imageUrl && (
                <img src={imageUrl} alt={card.name} className="w-16 rounded" />
              )}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-mtg-text">{card.name}</div>
                <div className="text-xs text-mtg-text-dim">{card.type_line}</div>
                {card.prices?.usd && <div className="text-xs text-mtg-green">${card.prices.usd}</div>}
                <input
                  type="text"
                  placeholder="Notes (optional)"
                  value={noteInput[card.id] || ''}
                  onChange={e => setNoteInput(prev => ({ ...prev, [card.id]: e.target.value }))}
                  className="mt-1 w-full bg-mtg-dark text-xs text-mtg-text rounded px-2 py-1 border border-mtg-surface-light focus:outline-none focus:border-mtg-accent"
                />
              </div>
              <button
                onClick={() => handleAdd(card)}
                disabled={alreadyOnList}
                className={`shrink-0 p-1.5 rounded transition-colors ${
                  alreadyOnList
                    ? 'bg-mtg-surface text-mtg-text-dim cursor-not-allowed'
                    : 'bg-mtg-accent text-white hover:bg-mtg-accent/80'
                }`}
                title={alreadyOnList ? 'Already on wishlist' : 'Add to wishlist'}
              >
                <Plus size={14} />
              </button>
            </div>
          )
        })}
      </div>

      {!loading && query.length >= 2 && results.length === 0 && (
        <div className="text-sm text-mtg-text-dim py-2">No cards found.</div>
      )}

      <div className="mt-3 text-xs text-mtg-text-dim">
        Powered by <a href="https://scryfall.com" target="_blank" rel="noopener noreferrer" className="text-mtg-accent-light hover:underline">Scryfall</a>
      </div>
    </div>
  )
}
