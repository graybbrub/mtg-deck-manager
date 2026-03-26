import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDeckStore } from '../hooks/useDeckStore'
import { commanderNameToSlug } from '../utils/edhrec'
import type { Tier } from '../types/deck'

const tiers: Tier[] = ['S', 'A', 'B', 'C', 'D', 'C/B', 'B/C']

export default function AddDeck() {
  const { addDeck } = useDeckStore()
  const navigate = useNavigate()

  const [commanderName, setCommanderName] = useState('')
  const [commanderFullName, setCommanderFullName] = useState('')
  const [tier, setTier] = useState<Tier>('B')
  const [themes, setThemes] = useState('')
  const [moxfieldUrl, setMoxfieldUrl] = useState('')
  const [isWantToBuild, setIsWantToBuild] = useState(false)
  const [edhrSlug, setEdhrSlug] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!commanderName.trim()) return

    const id = commanderName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      + (isWantToBuild ? '-wtb' : '')

    const slug = edhrSlug.trim() || commanderNameToSlug(commanderFullName || commanderName)
    const today = new Date().toISOString().split('T')[0]

    addDeck({
      id,
      commanderName: commanderName.trim(),
      commanderFullName: commanderFullName.trim() || undefined,
      tier,
      themes: themes.split(',').map(t => t.trim()).filter(Boolean),
      moxfieldUrl: moxfieldUrl.trim(),
      moxfieldLastUpdated: isWantToBuild ? '' : today,
      paperLastUpdated: isWantToBuild ? '' : today,
      edhrSlug: slug,
      wishlist: [],
      playtestNotes: [],
      gameLog: [],
      changelog: [],
      isWantToBuild,
      createdAt: today,
    })

    navigate('/')
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-xl font-bold mb-6">Add New Deck</h1>

      <form onSubmit={handleSubmit} className="bg-mtg-surface rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-sm text-mtg-text-dim mb-1">Commander Name *</label>
          <input
            type="text"
            value={commanderName}
            onChange={e => setCommanderName(e.target.value)}
            placeholder="e.g. Omnath of Creation"
            className="w-full bg-mtg-dark border border-mtg-surface-light rounded-lg px-3 py-2 text-sm text-mtg-text focus:outline-none focus:border-mtg-accent"
            required
          />
        </div>

        <div>
          <label className="block text-sm text-mtg-text-dim mb-1">Full Official MTG Name</label>
          <input
            type="text"
            value={commanderFullName}
            onChange={e => setCommanderFullName(e.target.value)}
            placeholder="e.g. Omnath, Locus of Creation"
            className="w-full bg-mtg-dark border border-mtg-surface-light rounded-lg px-3 py-2 text-sm text-mtg-text focus:outline-none focus:border-mtg-accent"
          />
        </div>

        <div>
          <label className="block text-sm text-mtg-text-dim mb-1">Tier</label>
          <div className="flex gap-2 flex-wrap">
            {tiers.map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setTier(t)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  tier === t ? 'bg-mtg-accent text-white' : 'bg-mtg-dark text-mtg-text-dim hover:bg-mtg-surface-light'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm text-mtg-text-dim mb-1">Themes (comma-separated)</label>
          <input
            type="text"
            value={themes}
            onChange={e => setThemes(e.target.value)}
            placeholder="e.g. Tokens, Control, Combos"
            className="w-full bg-mtg-dark border border-mtg-surface-light rounded-lg px-3 py-2 text-sm text-mtg-text focus:outline-none focus:border-mtg-accent"
          />
        </div>

        <div>
          <label className="block text-sm text-mtg-text-dim mb-1">Moxfield URL</label>
          <input
            type="url"
            value={moxfieldUrl}
            onChange={e => setMoxfieldUrl(e.target.value)}
            placeholder="https://moxfield.com/decks/..."
            className="w-full bg-mtg-dark border border-mtg-surface-light rounded-lg px-3 py-2 text-sm text-mtg-text focus:outline-none focus:border-mtg-accent"
          />
        </div>

        <div>
          <label className="block text-sm text-mtg-text-dim mb-1">EDHREC Slug (auto-generated if blank)</label>
          <input
            type="text"
            value={edhrSlug}
            onChange={e => setEdhrSlug(e.target.value)}
            placeholder="e.g. omnath-locus-of-creation"
            className="w-full bg-mtg-dark border border-mtg-surface-light rounded-lg px-3 py-2 text-sm text-mtg-text focus:outline-none focus:border-mtg-accent"
          />
          <p className="text-xs text-mtg-text-dim mt-1">
            Used for the EDHREC optimized link. Check EDHREC if unsure.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="wtb"
            checked={isWantToBuild}
            onChange={e => setIsWantToBuild(e.target.checked)}
            className="accent-mtg-accent"
          />
          <label htmlFor="wtb" className="text-sm text-mtg-text-dim">Want to Build (not yet constructed)</label>
        </div>

        <button
          type="submit"
          className="w-full bg-mtg-accent text-white py-2.5 rounded-lg font-medium hover:bg-mtg-accent/80 transition-colors"
        >
          Add Deck
        </button>
      </form>
    </div>
  )
}
