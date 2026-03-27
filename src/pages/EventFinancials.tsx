import React, { useEffect, useState } from 'react'
import { supabase, EventFinancial, Venue } from '../lib/supabase'
import { TrendingUp, TrendingDown, DollarSign, Download, BarChart3 } from 'lucide-react'

function calcProfit(f: EventFinancial) {
  return (f.revenue || 0) - (f.dj_fees || 0) - (f.production_costs || 0) - (f.other_expenses || 0)
}

function formatMoney(n: number, currency = 'USD') {
  return `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 0 })} ${currency}`
}

export default function EventFinancials() {
  const [financials, setFinancials] = useState<EventFinancial[]>([])
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [venueFilter, setVenueFilter] = useState('')

  useEffect(() => {
    const load = async () => {
      const [f, v] = await Promise.all([
        supabase.from('event_financials').select('*, venues(*), bookings(*, venues(*))').order('date', { ascending: false }),
        supabase.from('venues').select('*').order('name'),
      ])
      setFinancials(f.data || [])
      setVenues(v.data || [])
      setLoading(false)
    }
    load()
  }, [])

  const filtered = financials.filter(f => !venueFilter || f.venue_id === venueFilter)

  const totalRevenue = filtered.reduce((s, f) => s + (f.revenue || 0), 0)
  const totalDjFees = filtered.reduce((s, f) => s + (f.dj_fees || 0), 0)
  const totalProduction = filtered.reduce((s, f) => s + (f.production_costs || 0), 0)
  const totalOther = filtered.reduce((s, f) => s + (f.other_expenses || 0), 0)
  const totalExpenses = totalDjFees + totalProduction + totalOther
  const totalProfit = totalRevenue - totalExpenses
  const marginPct = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0.0'

  const exportCSV = () => {
    const headers = ['Date','Venue','Artist','Revenue','DJ Fees','Production','Other Expenses','Net Profit','Currency','Notes']
    const rows = filtered.map(f => {
      const booking = f.bookings as any
      return [
        f.date || booking?.date,
        (f.venues as any)?.name || '',
        booking?.headline_artist || '',
        f.revenue, f.dj_fees, f.production_costs, f.other_expenses,
        calcProfit(f), f.currency, f.notes
      ]
    })
    const csv = [headers, ...rows].map(r => r.map(c => `"${c ?? ''}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'event_financials.csv'
    a.click()
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Event Financials</h1>
          <p className="text-gray-500 text-sm">Cierre de gastos — P&L per event</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={venueFilter} onChange={e => setVenueFilter(e.target.value)}
            className="py-2 px-3 bg-dark-700 border border-dark-400 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-purple-500/50">
            <option value="">All Venues</option>
            {venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
          <button onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600/20 border border-purple-500/30 rounded-lg text-purple-300 text-sm hover:bg-purple-600/30 transition-all">
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Revenue</p>
          <p className="text-xl font-bold text-emerald-300 mt-1">{formatMoney(totalRevenue)}</p>
        </div>
        <div className="rounded-xl border border-pink-500/20 bg-pink-500/5 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider">DJ Fees</p>
          <p className="text-xl font-bold text-pink-300 mt-1">{formatMoney(totalDjFees)}</p>
        </div>
        <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Production</p>
          <p className="text-xl font-bold text-orange-300 mt-1">{formatMoney(totalProduction)}</p>
        </div>
        <div className="rounded-xl border border-gray-500/20 bg-gray-500/5 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Other</p>
          <p className="text-xl font-bold text-gray-300 mt-1">{formatMoney(totalOther)}</p>
        </div>
        <div className={`rounded-xl border p-4 ${totalProfit >= 0 ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-red-500/30 bg-red-500/10'}`}>
          <div className="flex items-center gap-1.5 mb-1">
            {totalProfit >= 0 ? <TrendingUp size={14} className="text-emerald-400" /> : <TrendingDown size={14} className="text-red-400" />}
            <p className="text-xs text-gray-500 uppercase tracking-wider">Net P&L</p>
          </div>
          <p className={`text-xl font-bold ${totalProfit >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>{formatMoney(totalProfit)}</p>
          <p className="text-xs text-gray-500 mt-0.5">{marginPct}% margin</p>
        </div>
      </div>

      {/* Expense breakdown bar */}
      {totalRevenue > 0 && (
        <div className="rounded-xl border border-dark-400 bg-dark-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={16} className="text-purple-400" />
            <h2 className="text-sm font-semibold text-white">Expense Breakdown</h2>
            <span className="text-xs text-gray-500 ml-auto">of ${totalRevenue.toLocaleString()} revenue</span>
          </div>
          <div className="space-y-3">
            {[
              { label: 'DJ Fees', value: totalDjFees, color: 'bg-pink-500' },
              { label: 'Production', value: totalProduction, color: 'bg-orange-500' },
              { label: 'Other', value: totalOther, color: 'bg-gray-500' },
              { label: 'Profit', value: Math.max(0, totalProfit), color: 'bg-emerald-500' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-3">
                <span className="text-xs text-gray-400 w-24">{item.label}</span>
                <div className="flex-1 h-2 bg-dark-500 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-700`}
                    style={{ width: `${Math.min(100, (item.value / totalRevenue) * 100)}%` }}
                  />
                </div>
                <span className="text-xs font-mono text-gray-300 w-24 text-right">{formatMoney(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Events table */}
      <div className="overflow-x-auto rounded-xl border border-dark-400">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-dark-400 bg-dark-700">
              <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Artist</th>
              <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Venue</th>
              <th className="px-4 py-3 text-right text-xs text-gray-500 uppercase tracking-wider">Revenue</th>
              <th className="px-4 py-3 text-right text-xs text-gray-500 uppercase tracking-wider">DJ Fees</th>
              <th className="px-4 py-3 text-right text-xs text-gray-500 uppercase tracking-wider">Production</th>
              <th className="px-4 py-3 text-right text-xs text-gray-500 uppercase tracking-wider">Other</th>
              <th className="px-4 py-3 text-right text-xs text-gray-500 uppercase tracking-wider">Net P&L</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-400">
            {filtered.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-600">No financial records found</td></tr>
            ) : filtered.map(f => {
              const booking = f.bookings as any
              const profit = calcProfit(f)
              const displayDate = f.date || booking?.date
              return (
                <tr key={f.id} className="hover:bg-dark-600/40 transition-colors">
                  <td className="px-4 py-3 text-gray-300 whitespace-nowrap">
                    {displayDate ? new Date(displayDate + 'T12:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                  </td>
                  <td className="px-4 py-3 text-white font-medium">{booking?.headline_artist || '—'}</td>
                  <td className="px-4 py-3 text-gray-400">{(f.venues as any)?.name || (booking?.venues as any)?.name || '—'}</td>
                  <td className="px-4 py-3 text-right text-emerald-400 font-mono">{formatMoney(f.revenue || 0, f.currency)}</td>
                  <td className="px-4 py-3 text-right text-pink-400 font-mono">{formatMoney(f.dj_fees || 0, f.currency)}</td>
                  <td className="px-4 py-3 text-right text-orange-400 font-mono">{formatMoney(f.production_costs || 0, f.currency)}</td>
                  <td className="px-4 py-3 text-right text-gray-400 font-mono">{formatMoney(f.other_expenses || 0, f.currency)}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`font-bold font-mono ${profit >= 0 ? 'text-emerald-300' : 'text-red-400'}`}>
                      {formatMoney(profit, f.currency)}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
          {filtered.length > 0 && (
            <tfoot>
              <tr className="border-t-2 border-dark-300 bg-dark-600/50">
                <td colSpan={3} className="px-4 py-3 text-xs text-gray-500 uppercase tracking-wider font-semibold">Totals</td>
                <td className="px-4 py-3 text-right font-bold text-emerald-300 font-mono">{formatMoney(totalRevenue)}</td>
                <td className="px-4 py-3 text-right font-bold text-pink-300 font-mono">{formatMoney(totalDjFees)}</td>
                <td className="px-4 py-3 text-right font-bold text-orange-300 font-mono">{formatMoney(totalProduction)}</td>
                <td className="px-4 py-3 text-right font-bold text-gray-300 font-mono">{formatMoney(totalOther)}</td>
                <td className="px-4 py-3 text-right">
                  <span className={`font-bold font-mono text-base ${totalProfit >= 0 ? 'text-emerald-300' : 'text-red-400'}`}>
                    {formatMoney(totalProfit)}
                  </span>
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  )
}
