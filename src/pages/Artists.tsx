import React, { useEffect, useState } from 'react'
import { supabase, Booking } from '../lib/supabase'
import { Search, Music2, Calendar, DollarSign } from 'lucide-react'

interface ArtistSummary {
  name: string
  bookingCount: number
  venues: string[]
  fees: string[]
  lastDate: string
  statuses: string[]
}

export default function Artists() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    supabase.from('bookings').select('*, venues(*)').order('date', { ascending: false }).then(({ data }) => {
      setBookings(data || [])
      setLoading(false)
    })
  }, [])

  // Build artist map
  const artistMap: Record<string, ArtistSummary> = {}
  bookings.forEach(b => {
    const artists = [b.headline_artist, ...(b.all_artists?.split(',').map(a => a.trim()) || [])].filter(Boolean)
    const seen = new Set<string>()
    artists.forEach(name => {
      if (!name || seen.has(name.toLowerCase())) return
      seen.add(name.toLowerCase())
      if (!artistMap[name]) {
        artistMap[name] = { name, bookingCount: 0, venues: [], fees: [], lastDate: b.date, statuses: [] }
      }
      artistMap[name].bookingCount++
      const venue = (b.venues as any)?.name
      if (venue && !artistMap[name].venues.includes(venue)) artistMap[name].venues.push(venue)
      if (b.fee && !artistMap[name].fees.includes(b.fee)) artistMap[name].fees.push(b.fee)
      if (b.date > artistMap[name].lastDate) artistMap[name].lastDate = b.date
      if (b.status && !artistMap[name].statuses.includes(b.status)) artistMap[name].statuses.push(b.status)
    })
  })

  const artists = Object.values(artistMap)
    .filter(a => !search || a.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.bookingCount - a.bookingCount)

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Artists</h1>
          <p className="text-gray-500 text-sm">{artists.length} unique artists</p>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search artist..."
            className="pl-9 pr-3 py-2 bg-dark-700 border border-dark-400 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50"
          />
        </div>
      </div>

      {artists.length === 0 ? (
        <div className="rounded-xl border border-dark-400 bg-dark-700 p-12 text-center text-gray-600">
          No artists found
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {artists.map(artist => (
            <div key={artist.name} className="rounded-xl border border-dark-400 bg-dark-700 p-5 hover:border-purple-500/30 transition-all">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {artist.name[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate">{artist.name}</h3>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar size={11} />
                      {artist.bookingCount} booking{artist.bookingCount !== 1 ? 's' : ''}
                    </span>
                    {artist.lastDate && (
                      <span>Last: {new Date(artist.lastDate + 'T12:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    )}
                  </div>
                  {artist.venues.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {artist.venues.map(v => (
                        <span key={v} className="text-xs px-1.5 py-0.5 rounded bg-dark-600 text-gray-400 border border-dark-400">{v}</span>
                      ))}
                    </div>
                  )}
                  {artist.fees.length > 0 && (
                    <div className="flex items-center gap-1 mt-2">
                      <DollarSign size={11} className="text-cyan-500" />
                      <span className="text-xs text-cyan-400 font-mono">{artist.fees.join(' / ')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
