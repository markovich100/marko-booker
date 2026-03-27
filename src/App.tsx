import React, { useState } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Bookings from './pages/Bookings'
import WeeklySchedule from './pages/WeeklySchedule'
import Artists from './pages/Artists'
import DjPayments from './pages/DjPayments'
import LogisticsPage from './pages/Logistics'
import EventFinancials from './pages/EventFinancials'
import { Menu, X } from 'lucide-react'

type Page = 'dashboard' | 'bookings' | 'schedule' | 'artists' | 'payments' | 'logistics' | 'financials'

export default function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const content = {
    dashboard:  <Dashboard />,
    bookings:   <Bookings />,
    schedule:   <WeeklySchedule />,
    artists:    <Artists />,
    payments:   <DjPayments />,
    logistics:  <LogisticsPage />,
    financials: <EventFinancials />,
  }[page]

  return (
    <div className="flex min-h-screen bg-dark-900">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar — desktop always visible, mobile drawer */}
      <div className={`fixed md:static z-30 transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <Sidebar current={page} onChange={p => { setPage(p); setSidebarOpen(false) }} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-dark-400 bg-dark-800">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-dark-600 transition-all">
            <Menu size={20} />
          </button>
          <span className="font-bold text-white">The Hacienda</span>
        </div>

        <main className="flex-1 p-6 md:p-8 overflow-auto">
          {content}
        </main>
      </div>
    </div>
  )
}
