import { useState } from 'react'
import { Plus, Check, ChevronDown } from 'lucide-react'
import { useDeckStore } from '../hooks/useDeckStore'

interface Props {
  cardName: string
  imageUrl?: string
  price?: string
}

export default function QuickAddButton({ cardName, imageUrl, price }: Props) {
  const { decks, addToWishlist } = useDeckStore()
  const [open, setOpen] = useState(false)
  const [added, setAdded] = useState<Record<string, boolean>>({})

  const builtDecks = decks.filter(d => !d.isWantToBuild)

  const handleAdd = (deckId: string) => {
    const deck = decks.find(d => d.id === deckId)
    if (!deck) return
    const alreadyOn = deck.wishlist.some(w => w.name === cardName)
    if (alreadyOn) return

    addToWishlist(deckId, {
      id: Date.now().toString(),
      name: cardName,
      imageUrl: imageUrl || '',
      price: price || undefined,
      addedDate: new Date().toISOString().split('T')[0],
    })
    setAdded(prev => ({ ...prev, [deckId]: true }))
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 bg-mtg-accent/80 text-white text-xs px-2 py-1 rounded hover:bg-mtg-accent transition-colors"
      >
        <Plus size={12} /> Add <ChevronDown size={10} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 bg-mtg-dark border border-mtg-surface-light rounded-lg shadow-xl z-50 w-56 max-h-64 overflow-y-auto">
            <div className="p-2 text-xs text-mtg-text-dim border-b border-mtg-surface-light">
              Add to wishlist:
            </div>
            {builtDecks.map(deck => {
              const alreadyOn = deck.wishlist.some(w => w.name === cardName)
              const justAdded = added[deck.id]
              return (
                <button
                  key={deck.id}
                  onClick={() => handleAdd(deck.id)}
                  disabled={alreadyOn || justAdded}
                  className={`w-full text-left px-3 py-1.5 text-sm flex items-center justify-between hover:bg-mtg-surface transition-colors ${
                    alreadyOn || justAdded ? 'text-mtg-text-dim' : 'text-mtg-text'
                  }`}
                >
                  <span className="truncate">{deck.commanderName}</span>
                  {(alreadyOn || justAdded) && <Check size={12} className="text-mtg-green shrink-0" />}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
