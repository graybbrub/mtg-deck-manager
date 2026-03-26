import type { MtgSet, ScryfallCard } from '../types/deck'

const SCRYFALL_API = 'https://api.scryfall.com'

export async function fetchSets(): Promise<MtgSet[]> {
  const res = await fetch(`${SCRYFALL_API}/sets`)
  const data = await res.json()
  return data.data
}

export async function searchCards(query: string): Promise<ScryfallCard[]> {
  if (!query.trim()) return []
  const res = await fetch(`${SCRYFALL_API}/cards/search?q=${encodeURIComponent(query)}&order=name`)
  if (!res.ok) return []
  const data = await res.json()
  return data.data || []
}

export async function getCardByName(name: string): Promise<ScryfallCard | null> {
  const res = await fetch(`${SCRYFALL_API}/cards/named?fuzzy=${encodeURIComponent(name)}`)
  if (!res.ok) return null
  return res.json()
}

export function getCardImageUrl(card: ScryfallCard): string {
  if (card.image_uris?.normal) return card.image_uris.normal
  if (card.card_faces?.[0]?.image_uris?.normal) return card.card_faces[0].image_uris.normal
  return ''
}

export function countNewSetsSince(sets: MtgSet[], sinceDate: string): number {
  const since = new Date(sinceDate)
  const validTypes = ['expansion', 'masters', 'draft_innovation', 'commander']
  return sets.filter(s => {
    const released = new Date(s.released_at)
    return released > since && validTypes.includes(s.set_type)
  }).length
}

export function getNewSetsSince(sets: MtgSet[], sinceDate: string): MtgSet[] {
  const since = new Date(sinceDate)
  const validTypes = ['expansion', 'masters', 'draft_innovation', 'commander']
  return sets
    .filter(s => {
      const released = new Date(s.released_at)
      return released > since && validTypes.includes(s.set_type)
    })
    .sort((a, b) => new Date(b.released_at).getTime() - new Date(a.released_at).getTime())
}
