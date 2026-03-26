import { useState } from 'react'
import { useDeckStore } from '../hooks/useDeckStore'

export default function SettingsPage() {
  const { settings, updateSettings } = useDeckStore()

  const [sheetId, setSheetId] = useState(settings.googleSheetsConfig?.sheetId || '')
  const [sheetName, setSheetName] = useState(settings.googleSheetsConfig?.sheetName || '')
  const [apiKey, setApiKey] = useState(settings.googleSheetsConfig?.apiKey || '')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    updateSettings({
      googleSheetsConfig: {
        sheetId: sheetId.trim(),
        sheetName: sheetName.trim() || undefined,
        apiKey: apiKey.trim() || undefined,
      },
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleReset = () => {
    if (confirm('This will reset all deck data to the initial defaults. Are you sure?')) {
      localStorage.removeItem('mtg-decks')
      localStorage.removeItem('mtg-settings')
      window.location.reload()
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-xl font-bold mb-6">Settings</h1>

      {/* Google Sheets Integration */}
      <div className="bg-mtg-surface rounded-xl p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Google Sheets Integration</h2>
        <p className="text-sm text-mtg-text-dim mb-4">
          Connect your playgroup's Google Sheets dataset to pull in last-played dates,
          game history, and matchup data. The sheet must be published to the web or you
          must provide an API key.
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-sm text-mtg-text-dim mb-1">
              Google Sheet ID
            </label>
            <input
              type="text"
              value={sheetId}
              onChange={e => setSheetId(e.target.value)}
              placeholder="e.g. 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
              className="w-full bg-mtg-dark border border-mtg-surface-light rounded-lg px-3 py-2 text-sm text-mtg-text focus:outline-none focus:border-mtg-accent"
            />
            <p className="text-xs text-mtg-text-dim mt-1">
              Found in the sheet URL: docs.google.com/spreadsheets/d/<strong>SHEET_ID</strong>/edit
            </p>
          </div>

          <div>
            <label className="block text-sm text-mtg-text-dim mb-1">
              Sheet/Tab Name (optional)
            </label>
            <input
              type="text"
              value={sheetName}
              onChange={e => setSheetName(e.target.value)}
              placeholder="e.g. Game Log"
              className="w-full bg-mtg-dark border border-mtg-surface-light rounded-lg px-3 py-2 text-sm text-mtg-text focus:outline-none focus:border-mtg-accent"
            />
          </div>

          <div>
            <label className="block text-sm text-mtg-text-dim mb-1">
              Google API Key (optional, for private sheets)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="AIza..."
              className="w-full bg-mtg-dark border border-mtg-surface-light rounded-lg px-3 py-2 text-sm text-mtg-text focus:outline-none focus:border-mtg-accent"
            />
          </div>

          <button
            onClick={handleSave}
            className="bg-mtg-accent text-white px-4 py-2 rounded-lg text-sm hover:bg-mtg-accent/80 transition-colors"
          >
            {saved ? 'Saved!' : 'Save Settings'}
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-mtg-surface rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-4">Data Management</h2>
        <p className="text-sm text-mtg-text-dim mb-4">
          All data is stored locally in your browser. Resetting will restore the initial deck list.
        </p>
        <button
          onClick={handleReset}
          className="bg-mtg-red/20 text-mtg-red px-4 py-2 rounded-lg text-sm hover:bg-mtg-red/30 transition-colors"
        >
          Reset All Data
        </button>
      </div>
    </div>
  )
}
