import { useState, useEffect, useCallback } from 'react'
import { Search, ChevronLeft, ChevronRight, Loader2, ArrowUpDown } from 'lucide-react'
import type { ScryfallCard } from '../types/deck'
import { getCardImageUrl } from '../utils/scryfall'
import QuickAddButton from '../components/QuickAddButton'

const COLOR_FILTERS = [
  { label: 'W', value: 'w', bg: 'bg-yellow-100 text-black' },
  { label: 'U', value: 'u', bg: 'bg-blue-600 text-white' },
  { label: 'B', value: 'b', bg: 'bg-gray-900 text-white' },
  { label: 'R', value: 'r', bg: 'bg-red-600 text-white' },
  { label: 'G', value: 'g', bg: 'bg-green-700 text-white' },
  { label: 'C', value: 'c', bg: 'bg-gray-400 text-black' },
]

const TYPE_FILTERS = ['Creature', 'Instant', 'Sorcery', 'Artifact', 'Enchantment', 'Planeswalker', 'Land']

type SortMode = 'date-desc' | 'date-asc' | 'color' | 'name' | 'cmc'

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'date-desc', label: 'Newest First' },
  { value: 'date-asc', label: 'Oldest First' },
  { value: 'color', label: 'Color' },
  { value: 'name', label: 'Name (A-Z)' },
  { value: 'cmc', label: 'Mana Cost' },
]

export default function Spoilers() {
  const [cards, setCards] = useState<ScryfallCard[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [nextPageUrl, setNextPageUrl] = useState<string | null>(null)
  const [prevPages, setPrevPages] = useState<ScryfallCard[][]>([])
  const [search, setSearch] = useState('')
  const [activeColors, setActiveColors] = useState<string[]>([])
  const [activeType, setActiveType] = useState('')
  const [totalCards, setTotalCards] = useState(0)
  const [sortMode, setSortMode] = useState<SortMode>('date-desc')

  const buildQuery = useCallback(() => {
    let q = 'date>=2026-01-01'
    if (search.trim()) {
      q += ` ${search.trim()}`
    }
    if (activeColors.length > 0) {
      const colorStr = activeColors.filter(c => c !== 'c').join('')
      if (activeColors.includes('c')) {
        q += ' c=c'
      } else {
        q += ` c>=${colorStr}`
      }
    }
    if (activeType) {
      q += ` t:${activeType.toLowerCase()}`
    }
    return q
  }, [search, activeColors, activeType])

  const getScryfallSort = useCallback((): { order: string; dir: string } => {
    switch (sortMode) {
      case 'date-desc': return { order: 'released', dir: 'desc' }
      case 'date-asc': return { order: 'released', dir: 'asc' }
      case 'color': return { order: 'color', dir: 'asc' }
      case 'name': return { order: 'name', dir: 'asc' }
      case 'cmc': return { order: 'cmc', dir: 'asc' }
      default: return { order: 'released', dir: 'desc' }
    }
  }, [sortMode])

  const fetchCards = useCallback(async (url?: string) => {
    setLoading(true)
    try {
      const sort = getScryfallSort()
      const fetchUrl = url || `https://api.scryfall.com/cards/search?q=${encodeURIComponent(buildQuery())}&order=${sort.order}&dir=${sort.dir}&unique=cards`
      const res = await fetch(fetchUrl)
      if (!res.ok) {
        setCards([])
        setHasMore(false)
        setTotalCards(0)
        setLoading(false)
        return
      }
      const data = await res.json()
      setCards(data.data || [])
      setHasMore(data.has_more || false)
      setNextPageUrl(data.next_page || null)
      setTotalCards(data.total_cards || 0)
    } catch {
      setCards([])
    }
    setLoading(false)
  }, [buildQuery, getScryfallSort])

  useEffect(() => {
    setPage(1)
    setPrevPages([])
    fetchCards()
  }, [fetchCards])

  const handleNextPage = () => {
    if (!nextPageUrl) return
    setPrevPages(prev => [...prev, cards])
    setPage(p => p + 1)
    fetchCards(nextPageUrl)
  }

  const handlePrevPage = () => {
    if (prevPages.length === 0) return
    const prev = [...prevPages]
    const lastPage = prev.pop()!
    setPrevPages(prev)
    setCards(lastPage)
    setPage(p => p - 1)
  }

  const toggleColor = (c: string) => {
    setActiveColors(prev =>
      prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-xl font-bold mb-4">Spoilers & New Cards</h1>

      {/* Filters */}
      <div className="bg-mtg-surface rounded-xl p-4 mb-6 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mtg-text-dim" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, text, keyword..."
              className="w-full bg-mtg-dark border border-mtg-surface-light rounded-lg pl-8 pr-3 py-2 text-sm text-mtg-text placeholder:text-mtg-text-dim focus:outline-none focus:border-mtg-accent"
            />
          </div>

          <div className="flex gap-1">
            {COLOR_FILTERS.map(c => (
              <button
                key={c.value}
                onClick={() => toggleColor(c.value)}
                className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center transition-all ${
                  activeColors.includes(c.value)
                    ? `${c.bg} ring-2 ring-mtg-accent ring-offset-1 ring-offset-mtg-surface`
                    : 'bg-mtg-dark text-mtg-text-dim hover:bg-mtg-surface-light'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Type filters */}
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => setActiveType('')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                !activeType ? 'bg-mtg-accent text-white' : 'bg-mtg-dark text-mtg-text-dim hover:bg-mtg-surface-light'
              }`}
            >
              All Types
            </button>
            {TYPE_FILTERS.map(t => (
              <button
                key={t}
                onClick={() => setActiveType(activeType === t ? '' : t)}
                className={`px-2 py-1 text-xs rounded transition-colors ${
                  activeType === t ? 'bg-mtg-accent text-white' : 'bg-mtg-dark text-mtg-text-dim hover:bg-mtg-surface-light'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="flex items-center gap-1.5 ml-auto">
            <ArrowUpDown size={14} className="text-mtg-text-dim" />
            <select
              value={sortMode}
              onChange={e => setSortMode(e.target.value as SortMode)}
              className="bg-mtg-dark border border-mtg-surface-light rounded-lg px-2 py-1 text-xs text-mtg-text focus:outline-none focus:border-mtg-accent"
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs text-mtg-text-dim">
          {totalCards > 0 ? `${totalCards} cards found` : ''} — Powered by Scryfall (2026 releases)
        </div>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-mtg-accent" size={32} />
        </div>
      ) : cards.length === 0 ? (
        <div className="text-center text-mtg-text-dim py-12">
          No cards found matching your filters.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {cards.map(card => {
              const imgUrl = getCardImageUrl(card)
              return (
                <div key={card.id} className="group relative">
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={card.name}
                      className="w-full rounded-xl shadow-lg transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full aspect-[488/680] bg-mtg-surface rounded-xl flex items-center justify-center text-sm text-mtg-text-dim p-2 text-center">
                      {card.name}
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent rounded-b-xl p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex items-end justify-between">
                      <div>
                        <div className="text-xs font-medium text-white truncate">{card.name}</div>
                        {card.prices?.usd && (
                          <div className="text-xs text-mtg-green">${card.prices.usd}</div>
                        )}
                      </div>
                      <QuickAddButton
                        cardName={card.name}
                        imageUrl={imgUrl}
                        price={card.prices?.usd || undefined}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-4 mt-6 pb-6">
            <button
              onClick={handlePrevPage}
              disabled={page === 1}
              className="flex items-center gap-1 px-4 py-2 bg-mtg-surface text-mtg-text rounded-lg disabled:opacity-30 hover:bg-mtg-surface-light transition-colors"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <span className="text-sm text-mtg-text-dim">Page {page}</span>
            <button
              onClick={handleNextPage}
              disabled={!hasMore}
              className="flex items-center gap-1 px-4 py-2 bg-mtg-surface text-mtg-text rounded-lg disabled:opacity-30 hover:bg-mtg-surface-light transition-colors"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
