import React, { useEffect, useState } from 'react'
import { supabase, DjPayment, Venue } from '../lib/supabase'
import { Download, Clock, CheckCircle, AlertCircle, FileText } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  paid:    'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  pending: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
}

function getWeekOf(date: string) {
  const d = new Date(date + 'T12:00:00')
  const mon = new Date(d)
  mon.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return mon.toISOString().split('T')[0]
}

function formatCurrency(amount: number, currency: string) {
  if (currency === 'COP') return `$${amount.toLocaleString('es-CO')} COP`
  return `$${amount.toLocaleString('en-US')} ${currency}`
}

export default function DjPayments() {
  const [payments, setPayments] = useState<DjPayment[]>([])
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [venueFilter, setVenueFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [weekFilter, setWeekFilter] = useState('')

  useEffect(() => {
    const load = async () => {
      const [p, v] = await Promise.all([
        supabase.from('dj_payments').select('*, venues(*)').order('date', { ascending: false }),
        supabase.from('venues').select('*').order('name'),
      ])
      setPayments(p.data || [])
      setVenues(v.data || [])
      setLoading(false)
    }
    load()
  }, [])

  // Group by week for Monday submission summary
  const weeks = [...new Set(payments.map(p => getWeekOf(p.date)))].sort((a, b) => b.localeCompare(a))

  const filtered = payments.filter(p => {
    const matchVenue = !venueFilter || p.venue_id === venueFilter
    const matchStatus = !statusFilter || p.status === statusFilter
    const matchWeek = !weekFilter || getWeekOf(p.date) === weekFilter
    return matchVenue && matchStatus && matchWeek
  })

  const pendingCount = filtered.filter(p => p.status === 'pending').length
  const pendingTotal = filtered.filter(p => p.status === 'pending').reduce((s, p) => s + (p.amount || 0), 0)

  // Weekly summaries
  const weeklySummaries = weeks.map(week => {
    const weekPayments = payments.filter(p => getWeekOf(p.date) === week)
    const total = weekPayments.reduce((s, p) => s + (p.amount || 0), 0)
    const submitted = weekPayments.filter(p => p.week_submitted).length
    const allDocs = weekPayments.filter(p => p.doc_rut && p.doc_cuenta_cobro && p.doc_cert_bancario).length
    return { week, count: weekPayments.length, total, submitted, allDocs, payments: weekPayments }
  })

  const exportWeekCSV = (weekStr: string) => {
    const wps = payments.filter(p => getWeekOf(p.date) === weekStr)
    const headers = ['Date','DJ Name','Venue','Amount','Currency','Status','RUT','Cuenta Cobro','Cert Bancario','Submitted','Notes']
    const rows = wps.map(p => [
      p.date, p.dj_name, (p.venues as any)?.name || '', p.amount, p.currency,
      p.status, p.doc_rut ? 'Yes' : 'No', p.doc_cuenta_cobro ? 'Yes' : 'No',
      p.doc_cert_bancario ? 'Yes' : 'No', p.week_submitted ? 'Yes' : 'No', p.notes
    ])
    const csv = [headers, ...rows].map(r => r.map(c => `"${c ?? ''}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = `payments_week_${weekStr}.csv`
    a.click()
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">DJ Payments</h1>
        <p className="text-gray-500 text-sm">Cuentas de cobro — submit before Monday 2pm</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle size={16} className="text-yellow-400" />
            <p className="text-xs text-gray-500 uppercase tracking-wider">Pending</p>
          </div>
          <p className="text-2xl font-bold text-yellow-300">{pendingCount}</p>
          <p className="text-xs text-gray-500 mt-0.5">payments to process</p>
        </div>
        <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle size={16} className="text-yellow-400" />
            <p className="text-xs text-gray-500 uppercase tracking-wider">Pending Amount</p>
          </div>
          <p className="text-2xl font-bold text-yellow-300">${pendingTotal.toLocaleString()}</p>
          <p className="text-xs text-gray-500 mt-0.5">COP (filtered view)</p>
        </div>
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock size={16} className="text-emerald-400" />
            <p className="text-xs text-gray-500 uppercase tracking-wider">Submission Deadline</p>
          </div>
          <p className="text-lg font-bold text-emerald-300">Mon 2:00 PM</p>
          <p className="text-xs text-gray-500 mt-0.5">weekly deadline</p>
        </div>
      </div>

      {/* Weekly Submission Summary */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-3">Weekly Summaries</h2>
        <div className="space-y-3">
          {weeklySummaries.slice(0, 4).map(ws => (
            <div key={ws.week} className="rounded-xl border border-dark-400 bg-dark-700 p-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Week of {new Date(ws.week + 'T12:00:00').toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                  <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                    <span>{ws.count} DJs</span>
                    <span className="text-cyan-400 font-mono">${ws.total.toLocaleString()}</span>
                    <span>{ws.submitted}/{ws.count} submitted</span>
                    <span>{ws.allDocs}/{ws.count} docs complete</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {ws.submitted < ws.count && (
                    <span className="text-xs px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">
                      Pending submission
                    </span>
                  )}
                  <button onClick={() => exportWeekCSV(ws.week)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600/20 border border-purple-500/30 rounded-lg text-purple-300 text-xs hover:bg-purple-600/30 transition-all">
                    <Download size={12} /> Export
                  </button>
                </div>
              </div>
              {/* Mini payment list */}
              <div className="mt-3 space-y-1">
                {ws.payments.map(p => (
                  <div key={p.id} className="flex items-center justify-between text-xs py-1.5 border-t border-dark-500">
                    <div className="flex items-center gap-3">
                      <span className="text-gray-300 font-medium w-32 truncate">{p.dj_name}</span>
                      <span className="text-gray-500">{new Date(p.date + 'T12:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' })}</span>
                      <span className="text-gray-500">{(p.venues as any)?.name || '—'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-cyan-400">{formatCurrency(p.amount, p.currency)}</span>
                      <div className="flex gap-1">
                        <span title="RUT" className={`text-xs px-1 py-0.5 rounded ${p.doc_rut ? 'bg-emerald-500/20 text-emerald-400' : 'bg-dark-500 text-gray-600'}`}>RUT</span>
                        <span title="Cuenta" className={`text-xs px-1 py-0.5 rounded ${p.doc_cuenta_cobro ? 'bg-emerald-500/20 text-emerald-400' : 'bg-dark-500 text-gray-600'}`}>CC</span>
                        <span title="Cert Bancario" className={`text-xs px-1 py-0.5 rounded ${p.doc_cert_bancario ? 'bg-emerald-500/20 text-emerald-400' : 'bg-dark-500 text-gray-600'}`}>CB</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full border ${STATUS_COLORS[p.status] || STATUS_COLORS.pending}`}>{p.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {weeklySummaries.length === 0 && (
            <div className="rounded-xl border border-dark-400 bg-dark-700 p-8 text-center text-gray-600">No payment records found</div>
          )}
        </div>
      </div>

      {/* Full table */}
      <div>
        <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
          <h2 className="text-lg font-semibold text-white">All Payments</h2>
          <div className="flex items-center gap-2">
            <select value={venueFilter} onChange={e => setVenueFilter(e.target.value)}
              className="py-1.5 px-3 bg-dark-700 border border-dark-400 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-purple-500/50">
              <option value="">All Venues</option>
              {venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="py-1.5 px-3 bg-dark-700 border border-dark-400 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-purple-500/50">
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
            </select>
            <select value={weekFilter} onChange={e => setWeekFilter(e.target.value)}
              className="py-1.5 px-3 bg-dark-700 border border-dark-400 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-purple-500/50">
              <option value="">All Weeks</option>
              {weeks.map(w => <option key={w} value={w}>Week of {w}</option>)}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-dark-400">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-400 bg-dark-700">
                <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">DJ Name</th>
                <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Venue</th>
                <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Documents</th>
                <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Submitted</th>
                <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-400">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-gray-600">No payments found</td></tr>
              ) : filtered.map(p => (
                <tr key={p.id} className="hover:bg-dark-600/40">
                  <td className="px-4 py-3 text-gray-300">{new Date(p.date + 'T12:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                  <td className="px-4 py-3 text-white font-medium">{p.dj_name}</td>
                  <td className="px-4 py-3 text-gray-400">{(p.venues as any)?.name || '—'}</td>
                  <td className="px-4 py-3 text-cyan-400 font-mono">{formatCurrency(p.amount, p.currency)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <span className={`text-xs px-1 py-0.5 rounded ${p.doc_rut ? 'bg-emerald-500/20 text-emerald-400' : 'bg-dark-500 text-gray-600'}`}>RUT</span>
                      <span className={`text-xs px-1 py-0.5 rounded ${p.doc_cuenta_cobro ? 'bg-emerald-500/20 text-emerald-400' : 'bg-dark-500 text-gray-600'}`}>CC</span>
                      <span className={`text-xs px-1 py-0.5 rounded ${p.doc_cert_bancario ? 'bg-emerald-500/20 text-emerald-400' : 'bg-dark-500 text-gray-600'}`}>CB</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {p.week_submitted
                      ? <CheckCircle size={16} className="text-emerald-400" />
                      : <Clock size={16} className="text-yellow-500" />}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full border ${STATUS_COLORS[p.status] || STATUS_COLORS.pending}`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
