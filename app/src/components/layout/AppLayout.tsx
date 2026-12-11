import { Home, Library, Search, Settings, type LucideIcon } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

const navItems: NavItem[] = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/buscar', label: 'Buscar', icon: Search },
  { to: '/biblioteca', label: 'Biblioteca', icon: Library },
  { to: '/ajustes', label: 'Ajustes', icon: Settings },
]

export function AppLayout() {
  return (
    <div className="min-h-dvh">
      {/* Desktop: top bar with glassmorphism */}
      <header className="glass sticky top-0 z-30 hidden border-b border-border md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo />
          <nav className="flex gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'bg-surface-2 text-accent' : 'text-muted hover:bg-surface hover:text-text'
                  }`
                }
              >
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Mobile: compact top bar */}
      <header className="glass sticky top-0 z-30 border-b border-border md:hidden">
        <div className="flex h-14 items-center px-4">
          <Logo />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 md:px-6 md:pb-12">
        <Outlet />
      </main>

      {/* Mobile: bottom navigation */}
      <nav className="glass fixed inset-x-0 bottom-0 z-30 border-t border-border pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="grid grid-cols-4">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-accent' : 'text-muted'
                }`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

function Logo() {
  return (
    <span className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-sm font-black text-bg">S</span>
      Saga Tracker
    </span>
  )
}
