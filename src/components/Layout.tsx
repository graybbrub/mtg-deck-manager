import { NavLink, Outlet } from 'react-router-dom'
import { Home, Plus, Telescope, BarChart3, Settings } from 'lucide-react'

const navItems = [
  { to: '/', label: 'Decks', icon: Home },
  { to: '/add', label: 'Add Deck', icon: Plus },
  { to: '/spoilers', label: 'Spoilers', icon: Telescope },
  { to: '/stats', label: 'Stats', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-mtg-dark border-b border-mtg-surface px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-mtg-accent-light tracking-wide whitespace-nowrap hidden sm:block">
          MTG Deck Manager
        </h1>
        <h1 className="text-xl font-bold text-mtg-accent-light tracking-wide sm:hidden">
          MTG
        </h1>
        <nav className="flex gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-mtg-accent text-white'
                    : 'text-mtg-text-dim hover:bg-mtg-surface hover:text-mtg-text'
                }`
              }
            >
              <Icon size={16} />
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  )
}
