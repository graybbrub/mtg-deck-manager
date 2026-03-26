import { useParams, Link } from 'react-router-dom'
import { ExternalLink, Calendar, Trash2, Plus, Pencil, Check, X } from 'lucide-react'
import { useState } from 'react'
import type { Deck } from '../types/deck'

const TIER_OPTIONS: Deck['tier'][] = ['S', 'A', 'B', 'B/C', 'C/B', 'C', 'D']
import { useDeckStore } from '../hooks/useDeckStore'
import TierBadge from '../components/TierBadge'
import { countNewSetsSince, getNewSetsSince } from '../utils/scryfall'
import { getEdhrecUrl } from '../utils/edhrec'
import CardSearch from '../components/CardSearch'
import Decklist from '../components/Decklist'
import EdhrecSuggestions from '../components/EdhrecSuggestions'

export default function DeckDetail() {
  const { id } = useParams<{ id: string }>()
  const { decks, sets, updateDeck, removeFromWishlist, addPlaytestNote, deletePlaytestNote } = useDeckStore()
  const deck = decks.find(d => d.id === id)
  const [showCardSearch, setShowCardSearch] = useState(false)
  const [noteText, setNoteText] = useState('')
  const [editingPaper, setEditingPaper] = useState(false)
  const [editingMoxfield, setEditingMoxfield] = useState(false)
  const [paperDate, setPaperDate] = useState('')
  const [moxfieldDate, setMoxfieldDate] = useState('')
  const [editingTier, setEditingTier] = useState(false)
  const [editingThemes, setEditingThemes] = useState(false)
  const [newTheme, setNewTheme] = useState('')

  if (!deck) {
    return <div className="text-mtg-text-dim">Deck not found.</div>
  }

  const newSets = deck.paperLastUpdated ? countNewSetsSince(sets, deck.paperLastUpdated) : 0
  const newSetsList = deck.paperLastUpdated ? getNewSetsSince(sets, deck.paperLastUpdated) : []
  const edhrecUrl = deck.edhrSlug ? getEdhrecUrl(deck.edhrSlug) : null

  const handleAddNote = () => {
    if (!noteText.trim()) return
    addPlaytestNote(deck.id, {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      note: noteText.trim(),
    })
    setNoteText('')
  }

  const handleUpdatePaperDate = () => {
    if (paperDate) {
      updateDeck(deck.id, { paperLastUpdated: paperDate })
    }
    setEditingPaper(false)
  }

  const handleUpdateMoxfieldDate = () => {
    if (moxfieldDate) {
      updateDeck(deck.id, { moxfieldLastUpdated: moxfieldDate })
    }
    setEditingMoxfield(false)
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/" className="text-mtg-accent-light text-sm hover:underline mb-4 inline-block">
        &larr; Back to decks
      </Link>

      {/* Header */}
      <div className="bg-mtg-surface rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-mtg-text">{deck.commanderName}</h1>
            {deck.commanderFullName && (
              <p className="text-mtg-text-dim text-sm">{deck.commanderFullName}</p>
            )}
          </div>
          {editingTier ? (
            <div className="flex items-center gap-1">
              {TIER_OPTIONS.map(t => (
                <button
                  key={t}
                  onClick={() => { updateDeck(deck.id, { tier: t }); setEditingTier(false) }}
                  className={`px-2 py-1 text-xs rounded font-bold transition-colors ${
                    t === deck.tier
                      ? 'bg-mtg-accent text-white'
                      : 'bg-mtg-dark text-mtg-text-dim hover:bg-mtg-surface-light'
                  }`}
                >
                  {t}
                </button>
              ))}
              <button onClick={() => setEditingTier(false)} className="text-mtg-text-dim hover:text-mtg-text ml-1">
                <X size={14} />
              </button>
            </div>
          ) : (
            <button onClick={() => setEditingTier(true)} className="group flex items-center gap-1.5">
              <TierBadge tier={deck.tier} />
              <Pencil size={12} className="text-mtg-text-dim opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          )}
        </div>

        {/* Themes */}
        <div className="flex flex-wrap gap-2 mb-4 items-center">
          {deck.themes.map(t => (
            <span key={t} className="text-xs bg-mtg-dark text-mtg-text-dim px-2 py-1 rounded flex items-center gap-1">
              {t}
              {editingThemes && (
                <button
                  onClick={() => updateDeck(deck.id, { themes: deck.themes.filter(th => th !== t) })}
                  className="text-mtg-red hover:text-red-400"
                >
                  <X size={10} />
                </button>
              )}
            </span>
          ))}
          {editingThemes ? (
            <form
              onSubmit={e => {
                e.preventDefault()
                const val = newTheme.trim()
                if (val && !deck.themes.includes(val)) {
                  updateDeck(deck.id, { themes: [...deck.themes, val] })
                  setNewTheme('')
                }
              }}
              className="flex items-center gap-1"
            >
              <input
                type="text"
                value={newTheme}
                onChange={e => setNewTheme(e.target.value)}
                placeholder="Add theme..."
                className="bg-mtg-dark border border-mtg-surface-light rounded px-2 py-0.5 text-xs text-mtg-text w-28 focus:outline-none focus:border-mtg-accent"
                autoFocus
              />
              <button type="submit" className="text-mtg-green hover:text-green-400"><Check size={14} /></button>
              <button type="button" onClick={() => setEditingThemes(false)} className="text-mtg-text-dim hover:text-mtg-text"><X size={14} /></button>
            </form>
          ) : (
            <button
              onClick={() => setEditingThemes(true)}
              className="text-xs text-mtg-text-dim hover:text-mtg-accent-light flex items-center gap-1 transition-colors"
            >
              <Pencil size={10} /> Edit
            </button>
          )}
        </div>

        {/* Links */}
        <div className="flex flex-wrap gap-3 mb-4">
          {deck.moxfieldUrl && (
            <a
              href={deck.moxfieldUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-mtg-accent/20 text-mtg-accent-light px-3 py-1.5 rounded-lg text-sm hover:bg-mtg-accent/30 transition-colors"
            >
              <ExternalLink size={14} /> Moxfield
            </a>
          )}
          {edhrecUrl && (
            <Link
              to={`/deck/${deck.id}/edhrec`}
              className="flex items-center gap-1.5 bg-mtg-green/20 text-mtg-green px-3 py-1.5 rounded-lg text-sm hover:bg-mtg-green/30 transition-colors"
            >
              <ExternalLink size={14} /> EDHREC (Optimized)
            </Link>
          )}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="bg-mtg-dark rounded-lg p-3">
            <div className="text-mtg-text-dim mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1"><Calendar size={12} /> Paper Updated</span>
              <button onClick={() => { setEditingPaper(!editingPaper); setPaperDate(deck.paperLastUpdated) }} className="text-mtg-accent-light text-xs hover:underline">
                Edit
              </button>
            </div>
            {editingPaper ? (
              <div className="flex gap-2 mt-1">
                <input type="date" value={paperDate} onChange={e => setPaperDate(e.target.value)} className="bg-mtg-surface text-mtg-text text-xs rounded px-2 py-1" />
                <button onClick={handleUpdatePaperDate} className="text-xs bg-mtg-accent text-white px-2 rounded">Save</button>
              </div>
            ) : (
              <div className="text-mtg-text font-medium">
                {deck.paperLastUpdated ? new Date(deck.paperLastUpdated).toLocaleDateString() : 'Not set'}
              </div>
            )}
          </div>

          <div className="bg-mtg-dark rounded-lg p-3">
            <div className="text-mtg-text-dim mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1"><Calendar size={12} /> Moxfield Updated</span>
              <button onClick={() => { setEditingMoxfield(!editingMoxfield); setMoxfieldDate(deck.moxfieldLastUpdated) }} className="text-mtg-accent-light text-xs hover:underline">
                Edit
              </button>
            </div>
            {editingMoxfield ? (
              <div className="flex gap-2 mt-1">
                <input type="date" value={moxfieldDate} onChange={e => setMoxfieldDate(e.target.value)} className="bg-mtg-surface text-mtg-text text-xs rounded px-2 py-1" />
                <button onClick={handleUpdateMoxfieldDate} className="text-xs bg-mtg-accent text-white px-2 rounded">Save</button>
              </div>
            ) : (
              <div className="text-mtg-text font-medium">
                {deck.moxfieldLastUpdated ? new Date(deck.moxfieldLastUpdated).toLocaleDateString() : 'Not set'}
              </div>
            )}
          </div>

          <div className="bg-mtg-dark rounded-lg p-3">
            <div className="text-mtg-text-dim mb-1 flex items-center gap-1">
              <Calendar size={12} /> New Sets Since Update
            </div>
            <div className={`font-medium ${newSets > 0 ? 'text-mtg-gold' : 'text-mtg-text'}`}>
              {newSets} set{newSets !== 1 ? 's' : ''}
            </div>
          </div>
        </div>

        {/* Last Played */}
        <div className="mt-4 bg-mtg-dark rounded-lg p-3 text-sm">
          <div className="text-mtg-text-dim mb-1">Last Played</div>
          <div className="text-mtg-text font-medium">
            {deck.lastPlayed
              ? new Date(deck.lastPlayed).toLocaleDateString()
              : 'Not yet tracked — connect Google Sheets in Settings'}
          </div>
        </div>

        {/* New sets detail */}
        {newSetsList.length > 0 && (
          <details className="mt-4">
            <summary className="text-sm text-mtg-gold cursor-pointer hover:underline">
              View {newSets} new set{newSets > 1 ? 's' : ''} released since last update
            </summary>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {newSetsList.map(s => (
                <div key={s.code} className="bg-mtg-dark rounded p-2 text-xs">
                  <div className="font-medium text-mtg-text">{s.name}</div>
                  <div className="text-mtg-text-dim">{new Date(s.released_at).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          </details>
        )}
      </div>

      {/* Decklist */}
      {deck.moxfieldUrl && (
        <div className="mb-6">
          <Decklist moxfieldUrl={deck.moxfieldUrl} commanderName={deck.commanderName} />
        </div>
      )}

      {/* Wishlist */}
      <div className="bg-mtg-surface rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Wishlist</h2>
          <button
            onClick={() => setShowCardSearch(!showCardSearch)}
            className="flex items-center gap-1 bg-mtg-accent text-white px-3 py-1.5 rounded-lg text-sm hover:bg-mtg-accent/80 transition-colors"
          >
            <Plus size={14} /> Add Card
          </button>
        </div>

        {showCardSearch && (
          <div className="mb-4">
            <CardSearch deckId={deck.id} onClose={() => setShowCardSearch(false)} />
          </div>
        )}

        {deck.wishlist.length === 0 ? (
          <p className="text-mtg-text-dim text-sm">No cards on wishlist yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {deck.wishlist.map(card => (
              <div key={card.id} className="bg-mtg-dark rounded-lg overflow-hidden group relative">
                {card.imageUrl && (
                  <img src={card.imageUrl} alt={card.name} className="w-full rounded-t-lg" />
                )}
                <div className="p-2">
                  <div className="text-sm font-medium text-mtg-text truncate">{card.name}</div>
                  {card.price && <div className="text-xs text-mtg-green">${card.price}</div>}
                  {card.notes && <div className="text-xs text-mtg-text-dim mt-1">{card.notes}</div>}
                </div>
                <button
                  onClick={() => removeFromWishlist(deck.id, card.id)}
                  className="absolute top-1 right-1 bg-mtg-red/80 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Playtest Notes */}
      <div className="bg-mtg-surface rounded-xl p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Playtest Notes</h2>

        <div className="flex gap-2 mb-4">
          <textarea
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            placeholder="Record observations from your last game..."
            className="flex-1 bg-mtg-dark border border-mtg-surface-light rounded-lg px-3 py-2 text-sm text-mtg-text placeholder:text-mtg-text-dim focus:outline-none focus:border-mtg-accent resize-none"
            rows={2}
          />
          <button
            onClick={handleAddNote}
            disabled={!noteText.trim()}
            className="bg-mtg-accent text-white px-4 rounded-lg text-sm hover:bg-mtg-accent/80 transition-colors disabled:opacity-40"
          >
            Add
          </button>
        </div>

        {deck.playtestNotes.length === 0 ? (
          <p className="text-mtg-text-dim text-sm">No notes yet.</p>
        ) : (
          <div className="space-y-2">
            {deck.playtestNotes.map(note => (
              <div key={note.id} className="bg-mtg-dark rounded-lg p-3 flex justify-between items-start gap-2">
                <div>
                  <div className="text-xs text-mtg-text-dim mb-1">{new Date(note.date).toLocaleDateString()}</div>
                  <div className="text-sm text-mtg-text">{note.note}</div>
                </div>
                <button
                  onClick={() => deletePlaytestNote(deck.id, note.id)}
                  className="text-mtg-red/60 hover:text-mtg-red transition-colors shrink-0"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* EDHREC Suggestions */}
      {deck.edhrSlug && (
        <div className="mb-6">
          <EdhrecSuggestions edhrSlug={deck.edhrSlug} deckId={deck.id} commanderName={deck.commanderName} />
        </div>
      )}

      {/* Stats Scaffolding */}
      <div className="bg-mtg-surface rounded-xl p-6 mb-6 opacity-60">
        <h2 className="text-lg font-semibold mb-2">Stats & Matchups</h2>
        <p className="text-mtg-text-dim text-sm">
          Coming soon — winrate tracking, matchup data, best/worst matchups from your playgroup dataset.
        </p>
      </div>

      {/* Changelog Scaffolding */}
      <div className="bg-mtg-surface rounded-xl p-6 opacity-60">
        <h2 className="text-lg font-semibold mb-2">Changelog</h2>
        <p className="text-mtg-text-dim text-sm">
          Coming soon — track cards swapped in and out of this deck over time.
        </p>
      </div>
    </div>
  )
}
