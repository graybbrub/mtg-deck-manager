import { useParams, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { ExternalLink, Loader2 } from 'lucide-react'
import { useDeckStore } from '../hooks/useDeckStore'
import { getEdhrecUrl } from '../utils/edhrec'
import QuickAddButton from '../components/QuickAddButton'

interface EdhrecCard {
  name: string
  sanitized: string
  synergy: number
  inclusion: number
  num_decks: number
  potential_decks: number
  imageUrl?: string
  price?: string
}

interface CardlistSection {
  header: string
  cardviews: EdhrecCard[]
}

const PRIORITY_SECTIONS = ['New Cards', 'High Synergy Cards', 'Top Cards', 'Game Changers']

export default function EdhrecBrowser() {
  const { id } = useParams<{ id: string }>()
  const { decks } = useDeckStore()
  const deck = decks.find(d => d.id === id)

  const [sections, setSections] = useState<CardlistSection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeSection, setActiveSection] = useState('')
  const [imageCache, setImageCache] = useState<Record<string, { url: string; price?: string }>>({})

  useEffect(() => {
    if (!deck?.edhrSlug) return

    const fetchEdhrec = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch(
          `https://json.edhrec.com/pages/commanders/${deck.edhrSlug}/optimized.json`
        )
        if (!res.ok) throw new Error('Failed to fetch EDHREC data')
        const data = await res.json()
        const cardlists: CardlistSection[] = data.container?.json_dict?.cardlists || []
        setSections(cardlists)
        if (cardlists.length > 0) {
          const first = cardlists.find(s => PRIORITY_SECTIONS.includes(s.header)) || cardlists[0]
          setActiveSection(first.header)
        }
      } catch (e: any) {
        setError(e.message || 'Failed to load')
      }
      setLoading(false)
    }

    fetchEdhrec()
  }, [deck?.edhrSlug])

  // Fetch images for visible cards from Scryfall
  const currentSection = sections.find(s => s.header === activeSection)

  useEffect(() => {
    if (!currentSection) return
    const namesToFetch = currentSection.cardviews
      .filter(c => !imageCache[c.name])
      .slice(0, 10)
      .map(c => c.name)

    if (namesToFetch.length === 0) return

    const fetchImages = async () => {
      for (const name of namesToFetch) {
        try {
          // Respect Scryfall rate limit: 50ms between requests
          await new Promise(r => setTimeout(r, 75))
          const res = await fetch(
            `https://api.scryfall.com/cards/named?exact=${encodeURIComponent(name)}`
          )
          if (res.ok) {
            const card = await res.json()
            const url =
              card.image_uris?.normal ||
              card.card_faces?.[0]?.image_uris?.normal ||
              ''
            setImageCache(prev => ({
              ...prev,
              [name]: { url, price: card.prices?.usd },
            }))
          }
        } catch {
          // skip
        }
      }
    }

    fetchImages()
  }, [currentSection, imageCache])

  if (!deck || !deck.edhrSlug) {
    return (
      <div className="text-mtg-text-dim">
        Deck not found or no EDHREC slug configured.{' '}
        <Link to="/" className="text-mtg-accent-light hover:underline">Back to decks</Link>
      </div>
    )
  }

  const edhrecUrl = getEdhrecUrl(deck.edhrSlug)

  // Separate priority sections from the rest
  const prioritySections = sections.filter(s => PRIORITY_SECTIONS.includes(s.header))
  const otherSections = sections.filter(s => !PRIORITY_SECTIONS.includes(s.header))

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div>
          <Link to={`/deck/${deck.id}`} className="text-mtg-accent-light text-sm hover:underline mb-1 inline-block">
            &larr; Back to {deck.commanderName}
          </Link>
          <h1 className="text-xl font-bold">
            EDHREC Suggestions — {deck.commanderName}
          </h1>
          <p className="text-sm text-mtg-text-dim">Bracket 4 / Optimized — Top cards for your commander</p>
        </div>
        <a
          href={edhrecUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-sm text-mtg-accent-light hover:underline shrink-0"
        >
          <ExternalLink size={14} /> Full page on EDHREC
        </a>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-mtg-accent" size={32} />
        </div>
      )}

      {error && (
        <div className="bg-mtg-red/20 text-mtg-red rounded-xl p-4 text-sm">{error}</div>
      )}

      {!loading && !error && sections.length > 0 && (
        <>
          {/* Section tabs */}
          <div className="flex flex-wrap gap-1 mb-4">
            {prioritySections.map(s => (
              <button
                key={s.header}
                onClick={() => setActiveSection(s.header)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  activeSection === s.header
                    ? 'bg-mtg-accent text-white'
                    : 'bg-mtg-surface text-mtg-gold hover:bg-mtg-surface-light'
                }`}
              >
                {s.header} ({s.cardviews.length})
              </button>
            ))}
            <div className="w-px bg-mtg-surface-light mx-1" />
            {otherSections.map(s => (
              <button
                key={s.header}
                onClick={() => setActiveSection(s.header)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  activeSection === s.header
                    ? 'bg-mtg-accent text-white'
                    : 'bg-mtg-surface text-mtg-text-dim hover:bg-mtg-surface-light'
                }`}
              >
                {s.header} ({s.cardviews.length})
              </button>
            ))}
          </div>

          {/* Cards grid */}
          {currentSection && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {currentSection.cardviews.map(card => {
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
                        className="w-full rounded-xl shadow-lg transition-transform group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full aspect-[488/680] bg-mtg-surface rounded-xl flex flex-col items-center justify-center text-sm text-mtg-text-dim p-3 text-center gap-2">
                        <div className="font-medium text-mtg-text">{card.name}</div>
                        <Loader2 size={16} className="animate-spin text-mtg-accent" />
                      </div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent rounded-b-xl p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="flex items-end justify-between gap-1">
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">{card.name}</div>
                          <div className="text-xs text-mtg-text-dim">
                            {inclusion}% of decks
                            {card.synergy > 0 && ` · +${Math.round(card.synergy * 100)}% synergy`}
                          </div>
                          {cached?.price && <div className="text-xs text-mtg-green">${cached.price}</div>}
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
          )}
        </>
      )}
    </div>
  )
}
