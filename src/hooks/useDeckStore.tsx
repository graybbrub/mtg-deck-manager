import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { Deck, MtgSet, WishlistCard, PlaytestNote, AppSettings } from '../types/deck'
import { initialDecks } from '../data/initialDecks'
import { fetchSets } from '../utils/scryfall'

interface DeckStore {
  decks: Deck[]
  sets: MtgSet[]
  setsLoading: boolean
  settings: AppSettings
  addDeck: (deck: Deck) => void
  updateDeck: (id: string, updates: Partial<Deck>) => void
  deleteDeck: (id: string) => void
  addToWishlist: (deckId: string, card: WishlistCard) => void
  removeFromWishlist: (deckId: string, cardId: string) => void
  addPlaytestNote: (deckId: string, note: PlaytestNote) => void
  deletePlaytestNote: (deckId: string, noteId: string) => void
  updateSettings: (settings: Partial<AppSettings>) => void
}

const DeckContext = createContext<DeckStore | null>(null)

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : fallback
  } catch {
    return fallback
  }
}

export function DeckProvider({ children }: { children: ReactNode }) {
  const [decks, setDecks] = useState<Deck[]>(() => loadFromStorage('mtg-decks', initialDecks))
  const [sets, setSets] = useState<MtgSet[]>([])
  const [setsLoading, setSetsLoading] = useState(true)
  const [settings, setSettings] = useState<AppSettings>(() => loadFromStorage('mtg-settings', {}))

  useEffect(() => {
    localStorage.setItem('mtg-decks', JSON.stringify(decks))
  }, [decks])

  useEffect(() => {
    localStorage.setItem('mtg-settings', JSON.stringify(settings))
  }, [settings])

  useEffect(() => {
    fetchSets()
      .then(data => {
        setSets(data)
        setSetsLoading(false)
      })
      .catch(() => setSetsLoading(false))
  }, [])

  const addDeck = (deck: Deck) => setDecks(prev => [...prev, deck])

  const updateDeck = (id: string, updates: Partial<Deck>) =>
    setDecks(prev => prev.map(d => (d.id === id ? { ...d, ...updates } : d)))

  const deleteDeck = (id: string) => setDecks(prev => prev.filter(d => d.id !== id))

  const addToWishlist = (deckId: string, card: WishlistCard) =>
    setDecks(prev =>
      prev.map(d => (d.id === deckId ? { ...d, wishlist: [...d.wishlist, card] } : d))
    )

  const removeFromWishlist = (deckId: string, cardId: string) =>
    setDecks(prev =>
      prev.map(d =>
        d.id === deckId ? { ...d, wishlist: d.wishlist.filter(c => c.id !== cardId) } : d
      )
    )

  const addPlaytestNote = (deckId: string, note: PlaytestNote) =>
    setDecks(prev =>
      prev.map(d =>
        d.id === deckId ? { ...d, playtestNotes: [note, ...d.playtestNotes] } : d
      )
    )

  const deletePlaytestNote = (deckId: string, noteId: string) =>
    setDecks(prev =>
      prev.map(d =>
        d.id === deckId
          ? { ...d, playtestNotes: d.playtestNotes.filter(n => n.id !== noteId) }
          : d
      )
    )

  const updateSettings = (s: Partial<AppSettings>) =>
    setSettings(prev => ({ ...prev, ...s }))

  return (
    <DeckContext.Provider
      value={{
        decks, sets, setsLoading, settings,
        addDeck, updateDeck, deleteDeck,
        addToWishlist, removeFromWishlist,
        addPlaytestNote, deletePlaytestNote,
        updateSettings,
      }}
    >
      {children}
    </DeckContext.Provider>
  )
}

export function useDeckStore(): DeckStore {
  const ctx = useContext(DeckContext)
  if (!ctx) throw new Error('useDeckStore must be used within DeckProvider')
  return ctx
}
