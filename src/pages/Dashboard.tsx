import React, { useEffect, useState } from 'react'
import { supabase, Booking, EventFinancial, DjPayment } from '../lib/supabase'
import StatCard from '../components/StatCard'
import { Calendar, Music, DollarSign, TrendingUp, Clock, MapPin, AlertCircle } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  pending:   'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  cancelled: 'bg-red-500/20 text-red-300 border-red-500/30',
  hold:      'bg-blue-500/20 text-blue-300 border-blue-500/30',
}

export default function Dashboard() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [financials, setFinancials] = useState<EventFinancial[]>([])
  const [payments, setPayments] = useState<DjPayment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const [b, f, p] = await Promise.all([
        supabase.from('bookings').select('*, venues(*)').order('date', { ascending: true }),
        supabase.from('event_financials').select('*'),
        supabase.from('dj_payments').select('*').eq('status', 'pending'),
      ])
      setBookings(b.data || [])
      setFinancials(f.data || [])
      setPayments(p.data || [])
      setLoading(false)
    }
    load()
  }, [])

  const today = new Date()
  const weekStart = new Date(today)
  weekStart.setDate(today.getDate() - today.getDay())
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)

  const thisWeek = bookings.filter(b => {
    const d = new Date(b.date)
    return d >= weekStart && d <= weekEnd
  })

  const upcoming = bookings
    .filter(b => new Date(b.date) >= today)
    .slice(0, 5)

  const totalRevenue = financials.reduce((s, f) => s + (f.revenue || 0), 0)
  const totalProfit = financials.reduce((s, f) =>
    s + (f.revenue || 0) - (f.dj_fees || 0) - (f.production_costs || 0) - (f.other_expenses || 0), 0)

  const pendingPaymentsTotal = payments.reduce((s, p) => s + (p.amount || 0), 0)

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white neon-text-purple">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">{today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="This Week" value={thisWeek.length} subtitle="bookings" icon={<Calendar size={20} />} color="purple" />
        <StatCard title="Total Bookings" value={bookings.length} subtitle="all time" icon={<Music size={20} />} color="cyan" />
        <StatCard
          title="Total Revenue"
          value={`$${totalRevenue.toLocaleString()}`}
          subtitle="across all events"
          icon={<DollarSign size={20} />}
          color="green"
        />
        <StatCard
          title="Pending Payments"
          value={payments.length}
          subtitle={`COP ${pendingPaymentsTotal.toLocaleString()}`}
          icon={<AlertCircle size={20} />}
          color="pink"
        />
      </div>

      {/* P&L Banner */}
      {financials.length > 0 && (
        <div className={`rounded-xl border p-5 flex items-center gap-6
          ${totalProfit >= 0 ? 'bg-emerald-600/10 border-emerald-500/20' : 'bg-red-600/10 border-red-500/20'}`}>
          <TrendingUp size={28} className={totalProfit >= 0 ? 'text-emerald-400' : 'text-red-400'} />
          <div>
            <p className="text-sm text-gray-400">Net P&L (all events)</p>
            <p className={`text-2xl font-bold ${totalProfit >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>
              ${totalProfit.toLocaleString()} USD
            </p>
          </div>
        </div>
      )}

      {/* Upcoming Events */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Next 5 Events</h2>
        {upcoming.length === 0 ? (
          <div className="rounded-xl border border-dark-400 bg-dark-700 p-8 text-center text-gray-500">
            No upcoming bookings
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map(b => (
              <div key={b.id} className="rounded-xl border border-dark-400 bg-dark-700 p-4 flex items-center gap-4 hover:border-purple-500/30 transition-all">
                <div className="text-center min-w-[52px]">
                  <p className="text-xs text-gray-500 uppercase">{new Date(b.date + 'T12:00:00').toLocaleDateString('en', { month: 'short' })}</p>
                  <p className="text-2xl font-bold text-white leading-none">{new Date(b.date + 'T12:00:00').getDate()}</p>
                </div>
                <div className="w-px h-10 bg-dark-400" />
                <div className="flex-1">
                  <p className="font-semibold text-white">{b.headline_artist}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <MapPin size={11} />{(b.venues as any)?.name || '—'}
                    </span>
                    {b.fee && <span className="text-xs text-cyan-400">{b.fee}</span>}
                  </div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full border ${STATUS_COLORS[b.status] || STATUS_COLORS.pending}`}>
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* This Week's Bookings */}
      {thisWeek.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Clock size={18} className="text-purple-400" /> This Week
          </h2>
          <div className="overflow-x-auto rounded-xl border border-dark-400">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-400 bg-dark-700">
                  <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Artist</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Venue</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-400">
                {thisWeek.map(b => (
                  <tr key={b.id} className="hover:bg-dark-600/50">
                    <td className="px-4 py-3 text-gray-300">{new Date(b.date + 'T12:00:00').toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}</td>
                    <td className="px-4 py-3 text-white font-medium">{b.headline_artist}</td>
                    <td className="px-4 py-3 text-gray-400">{(b.venues as any)?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLORS[b.status] || STATUS_COLORS.pending}`}>{b.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
