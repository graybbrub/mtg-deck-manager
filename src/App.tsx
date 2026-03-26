import { Routes, Route } from 'react-router-dom'
import { DeckProvider } from './hooks/useDeckStore'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import DeckDetail from './pages/DeckDetail'
import EdhrecBrowser from './pages/EdhrecBrowser'
import Spoilers from './pages/Spoilers'
import AddDeck from './pages/AddDeck'
import Stats from './pages/Stats'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  return (
    <DeckProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/deck/:id" element={<DeckDetail />} />
          <Route path="/deck/:id/edhrec" element={<EdhrecBrowser />} />
          <Route path="/spoilers" element={<Spoilers />} />
          <Route path="/add" element={<AddDeck />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </DeckProvider>
  )
}
