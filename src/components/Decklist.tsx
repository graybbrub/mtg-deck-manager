import { useState, useEffect } from 'react'
import { ExternalLink, Loader2 } from 'lucide-react'

interface Props {
  moxfieldUrl: string
  commanderName: string
}

interface MoxCard {
  name: string
  type_line: string
  mana_cost: string
  cmc: number
  scryfall_id: string
  quantity: number
}

type GroupedCards = Record<string, MoxCard[]>

function getMoxfieldDeckId(url: string): string | null {
  const match = url.match(/moxfield\.com\/decks\/([^/?#]+)/)
  return match ? match[1] : null
}

function groupByType(cards: MoxCard[]): GroupedCards {
  const groups: GroupedCards = {}
  for (const card of cards) {
    const typeLine = card.type_line || 'Other'
    let category = 'Other'
    if (typeLine.includes('Creature')) category = 'Creatures'
    else if (typeLine.includes('Instant')) category = 'Instants'
    else if (typeLine.includes('Sorcery')) category = 'Sorceries'
    else if (typeLine.includes('Artifact')) category = 'Artifacts'
    else if (typeLine.includes('Enchantment')) category = 'Enchantments'
    else if (typeLine.includes('Planeswalker')) category = 'Planeswalkers'
    else if (typeLine.includes('Land')) category = 'Lands'
    else if (typeLine.includes('Battle')) category = 'Battles'

    if (!groups[category]) groups[category] = []
    groups[category].push(card)
  }
  // Sort each group by cmc then name
  for (const key of Object.keys(groups)) {
    groups[key].sort((a, b) => a.cmc - b.cmc || a.name.localeCompare(b.name))
  }
  return groups
}

const CATEGORY_ORDER = ['Creatures', 'Instants', 'Sorceries', 'Artifacts', 'Enchantments', 'Planeswalkers', 'Battles', 'Lands', 'Other']

export default function Decklist({ moxfieldUrl, commanderName }: Props) {
  const deckId = getMoxfieldDeckId(moxfieldUrl)
  const [cards, setCards] = useState<MoxCard[]>([])
  const [commanders, setCommanders] = useState<MoxCard[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [hoveredCard, setHoveredCard] = useState<string | null>(null)

  const fetchDecklist = async (retries = 2) => {
    if (!deckId) return
    setLoading(true)
    setError('')
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        if (attempt > 0) await new Promise(r => setTimeout(r, 1000 * attempt))
        const res = await fetch(`/api/moxfield/v2/decks/all/${deckId}`)
        if (!res.ok) throw new Error(`Moxfield returned ${res.status}`)
        const data = await res.json()
        const mainboard: MoxCard[] = Object.values(data.mainboard || {}).map((entry: any) => ({
          name: entry.card.name,
          type_line: entry.card.type_line,
          mana_cost: entry.card.mana_cost || '',
          cmc: entry.card.cmc || 0,
          scryfall_id: entry.card.scryfall_id,
          quantity: entry.quantity,
        }))
        const cmders: MoxCard[] = Object.values(data.commanders || {}).map((entry: any) => ({
          name: entry.card.name,
          type_line: entry.card.type_line,
          mana_cost: entry.card.mana_cost || '',
          cmc: entry.card.cmc || 0,
          scryfall_id: entry.card.scryfall_id,
          quantity: entry.quantity,
        }))
        setCards(mainboard)
        setCommanders(cmders)
        setLoaded(true)
        setLoading(false)
        return
      } catch (e: any) {
        if (attempt === retries) {
          setError(e.message || 'Failed to load decklist')
        }
      }
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchDecklist()
  }, [deckId])

  if (!moxfieldUrl) {
    return (
      <div className="bg-mtg-surface rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-2">Decklist</h2>
        <p className="text-mtg-text-dim text-sm">No Moxfield link configured for this deck.</p>
      </div>
    )
  }

  const grouped = groupByType(cards)
  const totalCount = cards.reduce((sum, c) => sum + c.quantity, 0) + commanders.reduce((sum, c) => sum + c.quantity, 0)

  const getImageUrl = (scryfallId: string) =>
    `https://cards.scryfall.io/normal/front/${scryfallId.charAt(0)}/${scryfallId.charAt(1)}/${scryfallId}.jpg`

  return (
    <div className="bg-mtg-surface rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">
          Decklist {loaded && <span className="text-sm font-normal text-mtg-text-dim">({totalCount} cards)</span>}
        </h2>
        <a
          href={moxfieldUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 bg-mtg-accent/20 text-mtg-accent-light px-3 py-1.5 rounded-lg text-sm hover:bg-mtg-accent/30 transition-colors"
        >
          <ExternalLink size={14} /> Open in Moxfield
        </a>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="animate-spin text-mtg-accent" size={24} />
        </div>
      )}

      {error && (
        <div className="bg-mtg-red/20 text-mtg-red rounded-lg p-3 text-sm flex items-center justify-between">
          <span>{error} — Make sure the dev server is running (<code className="bg-mtg-dark px-1 rounded">npm run dev</code>)</span>
          <button
            onClick={() => fetchDecklist()}
            className="ml-3 px-3 py-1 bg-mtg-accent/30 text-mtg-accent-light rounded text-xs hover:bg-mtg-accent/50 transition-colors shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {loaded && (
        <div className="flex gap-6">
          {/* Card list */}
          <div className="flex-1 min-w-0">
            {/* Commander */}
            {commanders.length > 0 && (
              <div className="mb-3">
                <h3 className="text-xs font-bold text-mtg-gold uppercase tracking-wider mb-1">
                  Commander ({commanders.length})
                </h3>
                {commanders.map(card => (
                  <div
                    key={card.name}
                    className="flex items-center justify-between py-0.5 px-2 rounded hover:bg-mtg-dark/50 cursor-pointer text-sm"
                    onMouseEnter={() => setHoveredCard(card.scryfall_id)}
                    onMouseLeave={() => setHoveredCard(null)}
                  >
                    <span className="text-mtg-text truncate">{card.quantity > 1 ? `${card.quantity}x ` : ''}{card.name}</span>
                    <span className="text-mtg-text-dim text-xs shrink-0 ml-2">{card.mana_cost.replace(/\{/g, '').replace(/\}/g, ' ').trim()}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Mainboard by type */}
            {CATEGORY_ORDER.filter(cat => grouped[cat]).map(category => (
              <div key={category} className="mb-3">
                <h3 className="text-xs font-bold text-mtg-accent-light uppercase tracking-wider mb-1">
                  {category} ({grouped[category].reduce((s, c) => s + c.quantity, 0)})
                </h3>
                {grouped[category].map(card => (
                  <div
                    key={card.name}
                    className="flex items-center justify-between py-0.5 px-2 rounded hover:bg-mtg-dark/50 cursor-pointer text-sm"
                    onMouseEnter={() => setHoveredCard(card.scryfall_id)}
                    onMouseLeave={() => setHoveredCard(null)}
                  >
                    <span className="text-mtg-text truncate">{card.quantity > 1 ? `${card.quantity}x ` : ''}{card.name}</span>
                    <span className="text-mtg-text-dim text-xs shrink-0 ml-2">{card.mana_cost.replace(/\{/g, '').replace(/\}/g, ' ').trim()}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Card preview on hover */}
          <div className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-24">
              {hoveredCard ? (
                <img
                  src={getImageUrl(hoveredCard)}
                  alt="Card preview"
                  className="w-full rounded-xl shadow-lg"
                />
              ) : (
                <div className="w-full aspect-[488/680] bg-mtg-dark rounded-xl flex items-center justify-center text-sm text-mtg-text-dim p-4 text-center">
                  Hover over a card to preview
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
