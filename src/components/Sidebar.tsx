import React from 'react'
import {
  LayoutDashboard,
  Calendar,
  CalendarDays,
  Users,
  Wallet,
  Plane,
  TrendingUp,
  Music2,
} from 'lucide-react'

type Page = 'dashboard' | 'bookings' | 'schedule' | 'artists' | 'payments' | 'logistics' | 'financials'

interface SidebarProps {
  current: Page
  onChange: (p: Page) => void
}

const navItems: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard',  label: 'Dashboard',       icon: <LayoutDashboard size={18} /> },
  { id: 'bookings',   label: 'Bookings',         icon: <Calendar size={18} /> },
  { id: 'schedule',   label: 'Weekly Schedule',  icon: <CalendarDays size={18} /> },
  { id: 'artists',    label: 'Artists',          icon: <Users size={18} /> },
  { id: 'payments',   label: 'DJ Payments',      icon: <Wallet size={18} /> },
  { id: 'logistics',  label: 'Logistics',        icon: <Plane size={18} /> },
  { id: 'financials', label: 'Event Financials', icon: <TrendingUp size={18} /> },
]

export default function Sidebar({ current, onChange }: SidebarProps) {
  return (
    <aside className="w-64 min-h-screen bg-dark-800 border-r border-dark-400 flex flex-col">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-dark-400">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center shadow-neon-purple">
            <Music2 size={18} className="text-white" />
          </div>
          <div>
            <p className="text-xs text-gray-500 leading-none">MARKO BOOKER</p>
            <p className="font-bold text-white leading-tight neon-text-purple">The Hacienda</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 text-left
              ${current === item.id
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30 shadow-neon-purple'
                : 'text-gray-400 hover:text-white hover:bg-dark-600'
              }`}
          >
            <span className={current === item.id ? 'text-purple-400' : 'text-gray-500'}>
              {item.icon}
            </span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-dark-400">
        <p className="text-xs text-gray-600">© 2026 Marko Booker</p>
        <p className="text-xs text-gray-600">Colombia & International</p>
      </div>
    </aside>
  )
}
