import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Loader2, ChevronRight } from 'lucide-react'
import { getEdhrecUrl } from '../utils/edhrec'
import QuickAddButton from './QuickAddButton'

interface EdhrecCard {
  name: string
  sanitized: string
  synergy: number
  inclusion: number
  num_decks: number
  potential_decks: number
}

interface CardlistSection {
  header: string
  cardviews: EdhrecCard[]
}

interface Props {
  edhrSlug: string
  deckId: string
  commanderName: string
}

const SHOW_SECTIONS = ['New Cards', 'High Synergy Cards', 'Top Cards', 'Game Changers']

export default function EdhrecSuggestions({ edhrSlug, deckId, commanderName }: Props) {
  const [sections, setSections] = useState<CardlistSection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [imageCache, setImageCache] = useState<Record<string, { url: string; price?: string }>>({})

  useEffect(() => {
    if (!edhrSlug) return

    fetch(`https://json.edhrec.com/pages/commanders/${edhrSlug}/optimized.json`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to load EDHREC data')
        return res.json()
      })
      .then(data => {
        const cardlists: CardlistSection[] = data.container?.json_dict?.cardlists || []
        const filtered = cardlists.filter(s => SHOW_SECTIONS.includes(s.header))
        setSections(filtered)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [edhrSlug])

  // Fetch images for all visible cards
  const allCards = sections.flatMap(s => s.cardviews)

  useEffect(() => {
    const toFetch = allCards.filter(c => !imageCache[c.name]).slice(0, 8)
    if (toFetch.length === 0) return

    const fetchImages = async () => {
      for (const card of toFetch) {
        try {
          await new Promise(r => setTimeout(r, 75))
          const res = await fetch(`https://api.scryfall.com/cards/named?exact=${encodeURIComponent(card.name)}`)
          if (res.ok) {
            const data = await res.json()
            const url = data.image_uris?.normal || data.card_faces?.[0]?.image_uris?.normal || ''
            setImageCache(prev => ({ ...prev, [card.name]: { url, price: data.prices?.usd } }))
          }
        } catch { /* skip */ }
      }
    }
    fetchImages()
  }, [allCards, imageCache])

  if (!edhrSlug) return null

  const edhrecUrl = getEdhrecUrl(edhrSlug)

  return (
    <div className="bg-mtg-surface rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">EDHREC Top Picks</h2>
        <div className="flex items-center gap-2">
          <Link
            to={`/deck/${deckId}/edhrec`}
            className="flex items-center gap-1 text-sm text-mtg-accent-light hover:underline"
          >
            View All <ChevronRight size={14} />
          </Link>
          <a
            href={edhrecUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-mtg-text-dim hover:text-mtg-text"
          >
            <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="animate-spin text-mtg-accent" size={20} />
        </div>
      )}

      {error && (
        <div className="text-sm text-mtg-red">{error}</div>
      )}

      {!loading && !error && sections.length > 0 && (
        <div className="space-y-4">
          {sections.map(section => (
            <div key={section.header}>
              <h3 className="text-xs font-bold text-mtg-gold uppercase tracking-wider mb-2">
                {section.header}
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                {section.cardviews.slice(0, 5).map(card => {
                  const cached = imageCache[card.name]
                  const inclusion = card.potential_decks > 0
                    ? Math.round((card.num_decks / card.potential_decks) * 100)
                    : 0

                  return (
                    <div key={card.name} className="group relative">
                      {cached?.url ? (
                        <img
                          src={cached.url}
                          alt={card.name}
                          className="w-full rounded-lg shadow transition-transform group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full aspect-[488/680] bg-mtg-dark rounded-lg flex flex-col items-center justify-center text-xs text-mtg-text-dim p-2 text-center gap-1">
                          <span className="font-medium text-mtg-text">{card.name}</span>
                          <Loader2 size={12} className="animate-spin text-mtg-accent" />
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent rounded-b-lg p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="flex items-end justify-between gap-1">
                          <div className="min-w-0">
                            <div className="text-[10px] font-medium text-white truncate">{card.name}</div>
                            <div className="text-[10px] text-mtg-text-dim">{inclusion}% decks</div>
                          </div>
                          <QuickAddButton
                            cardName={card.name}
                            imageUrl={cached?.url}
                            price={cached?.price}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
