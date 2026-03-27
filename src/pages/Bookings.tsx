import React, { useEffect, useState } from 'react'
import { supabase, Booking, Venue } from '../lib/supabase'
import { Search, Filter, Download, CheckSquare, Hotel, Mic } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  pending:   'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  cancelled: 'bg-red-500/20 text-red-300 border-red-500/30',
  hold:      'bg-blue-500/20 text-blue-300 border-blue-500/30',
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function Bookings() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [venueFilter, setVenueFilter] = useState('')
  const [monthFilter, setMonthFilter] = useState('')
  const [yearFilter, setYearFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    const load = async () => {
      const [b, v] = await Promise.all([
        supabase.from('bookings').select('*, venues(*)').order('date', { ascending: false }),
        supabase.from('venues').select('*').order('name'),
      ])
      setBookings(b.data || [])
      setVenues(v.data || [])
      setLoading(false)
    }
    load()
  }, [])

  const years = [...new Set(bookings.map(b => new Date(b.date).getFullYear()))].sort((a,b) => b-a)

  const filtered = bookings.filter(b => {
    const d = new Date(b.date)
    const matchSearch = !search || b.headline_artist?.toLowerCase().includes(search.toLowerCase()) || b.all_artists?.toLowerCase().includes(search.toLowerCase())
    const matchVenue = !venueFilter || b.venue_id === venueFilter
    const matchMonth = !monthFilter || (d.getMonth() + 1) === parseInt(monthFilter)
    const matchYear = !yearFilter || d.getFullYear() === parseInt(yearFilter)
    const matchStatus = !statusFilter || b.status === statusFilter
    return matchSearch && matchVenue && matchMonth && matchYear && matchStatus
  })

  const exportCSV = () => {
    const headers = ['Date','Artist','All Artists','Venue','Fee','Talent Buyer','Agency','Status','Hotel','Tech Rider','Notes']
    const rows = filtered.map(b => [
      b.date, b.headline_artist, b.all_artists, (b.venues as any)?.name || '',
      b.fee, b.talent_buyer, b.agency, b.status,
      b.hotel ? 'Yes' : 'No', b.rider_tech ? 'Yes' : 'No', b.notes
    ])
    const csv = [headers, ...rows].map(r => r.map(c => `"${c || ''}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'bookings.csv'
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
          <h1 className="text-2xl font-bold text-white">Bookings</h1>
          <p className="text-gray-500 text-sm">{filtered.length} of {bookings.length} bookings</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-purple-600/20 border border-purple-500/30 rounded-lg text-purple-300 text-sm hover:bg-purple-600/30 transition-all">
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="relative md:col-span-2">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search artist..."
            className="w-full pl-9 pr-3 py-2 bg-dark-700 border border-dark-400 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50"
          />
        </div>
        <select value={venueFilter} onChange={e => setVenueFilter(e.target.value)}
          className="py-2 px-3 bg-dark-700 border border-dark-400 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-purple-500/50">
          <option value="">All Venues</option>
          {venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
        </select>
        <select value={monthFilter} onChange={e => setMonthFilter(e.target.value)}
          className="py-2 px-3 bg-dark-700 border border-dark-400 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-purple-500/50">
          <option value="">All Months</option>
          {MONTHS.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="py-2 px-3 bg-dark-700 border border-dark-400 rounded-lg text-sm text-gray-300 focus:outline-none focus:border-purple-500/50">
          <option value="">All Status</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="hold">Hold</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-dark-400">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-dark-400 bg-dark-700">
              <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Headline</th>
              <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">All Artists</th>
              <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Venue</th>
              <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Fee</th>
              <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Buyer</th>
              <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Agency</th>
              <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Extras</th>
              <th className="px-4 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-400">
            {filtered.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-12 text-center text-gray-600">No bookings found</td></tr>
            ) : filtered.map(b => (
              <tr key={b.id} className="hover:bg-dark-600/40 transition-colors">
                <td className="px-4 py-3 text-gray-300 whitespace-nowrap">
                  {new Date(b.date + 'T12:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
                </td>
                <td className="px-4 py-3 text-white font-semibold whitespace-nowrap">{b.headline_artist || '—'}</td>
                <td className="px-4 py-3 text-gray-400 max-w-[160px] truncate">{b.all_artists || '—'}</td>
                <td className="px-4 py-3 text-gray-300 whitespace-nowrap">{(b.venues as any)?.name || '—'}</td>
                <td className="px-4 py-3 text-cyan-400 whitespace-nowrap font-mono">{b.fee || '—'}</td>
                <td className="px-4 py-3 text-gray-400">{b.talent_buyer || '—'}</td>
                <td className="px-4 py-3 text-gray-400">{b.agency || '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    {b.hotel && <span title="Hotel" className="p-1 rounded bg-blue-500/20 text-blue-400"><Hotel size={11} /></span>}
                    {b.rider_tech && <span title="Tech Rider" className="p-1 rounded bg-purple-500/20 text-purple-400"><Mic size={11} /></span>}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full border ${STATUS_COLORS[b.status] || STATUS_COLORS.pending}`}>
                    {b.status || 'pending'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
