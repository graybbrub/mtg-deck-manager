import { Link } from 'react-router-dom'
import { useDeckStore } from '../hooks/useDeckStore'
import TierBadge from '../components/TierBadge'

export default function Stats() {
  const { decks, settings } = useDeckStore()
  const builtDecks = decks.filter(d => !d.isWantToBuild)

  const hasGoogleSheets = !!settings.googleSheetsConfig?.sheetId

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-xl font-bold mb-6">Stats & Matchups</h1>

      {!hasGoogleSheets && (
        <div className="bg-mtg-surface rounded-xl p-4 mb-6 border border-mtg-gold/30">
          <p className="text-sm text-mtg-gold mb-2">
            Connect your Google Sheets dataset in <Link to="/settings" className="underline">Settings</Link> to pull in game history, last played dates, and matchup data.
          </p>
        </div>
      )}

      {/* Deck Overview Table */}
      <div className="bg-mtg-surface rounded-xl p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Deck Overview</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-mtg-text-dim border-b border-mtg-surface-light">
                <th className="pb-2 pr-4">Commander</th>
                <th className="pb-2 pr-4">Tier</th>
                <th className="pb-2 pr-4">Last Played</th>
                <th className="pb-2 pr-4">Games</th>
                <th className="pb-2 pr-4">Win Rate</th>
                <th className="pb-2">Wishlist</th>
              </tr>
            </thead>
            <tbody>
              {builtDecks.map(deck => (
                <tr key={deck.id} className="border-b border-mtg-dark/50">
                  <td className="py-2 pr-4">
                    <Link to={`/deck/${deck.id}`} className="text-mtg-accent-light hover:underline">
                      {deck.commanderName}
                    </Link>
                  </td>
                  <td className="py-2 pr-4"><TierBadge tier={deck.tier} /></td>
                  <td className="py-2 pr-4 text-mtg-text-dim">
                    {deck.lastPlayed ? new Date(deck.lastPlayed).toLocaleDateString() : '—'}
                  </td>
                  <td className="py-2 pr-4 text-mtg-text-dim">
                    {deck.gameLog.length || '—'}
                  </td>
                  <td className="py-2 pr-4 text-mtg-text-dim">
                    {deck.gameLog.length > 0
                      ? `${Math.round((deck.gameLog.filter(g => g.result === 'win').length / deck.gameLog.length) * 100)}%`
                      : '—'}
                  </td>
                  <td className="py-2 text-mtg-text-dim">{deck.wishlist.length || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Matchup scaffolding */}
      <div className="bg-mtg-surface rounded-xl p-6 mb-6 opacity-60">
        <h2 className="text-lg font-semibold mb-2">Best & Worst Matchups</h2>
        <p className="text-sm text-mtg-text-dim">
          Coming soon — once Google Sheets is connected, this will show your best and worst matchups per commander based on your playgroup's dataset.
        </p>
      </div>

      {/* Meta analysis scaffolding */}
      <div className="bg-mtg-surface rounded-xl p-6 opacity-60">
        <h2 className="text-lg font-semibold mb-2">Playgroup Meta Analysis</h2>
        <p className="text-sm text-mtg-text-dim">
          Coming soon — analysis of which decks your commanders play against most, commander frequency in your meta, and tier distribution.
        </p>
      </div>
    </div>
  )
}
