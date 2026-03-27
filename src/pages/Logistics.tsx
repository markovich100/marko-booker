import React, { useEffect, useState } from 'react'
import { supabase, Logistics } from '../lib/supabase'
import { Plane, Hotel, Car, Search, ChevronDown, ChevronUp, Mail, Phone, User } from 'lucide-react'

export default function LogisticsPage() {
  const [logistics, setLogistics] = useState<Logistics[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    supabase.from('logistics').select('*, bookings(*, venues(*))').order('created_at', { ascending: false }).then(({ data }) => {
      setLogistics(data || [])
      setLoading(false)
    })
  }, [])

  const filtered = logistics.filter(l =>
    !search || l.artist_name?.toLowerCase().includes(search.toLowerCase())
  )

  const toggle = (id: string) => setExpanded(expanded === id ? null : id)

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Logistics</h1>
          <p className="text-gray-500 text-sm">Flights, hotels & transport per booking</p>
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

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dark-400 bg-dark-700 p-12 text-center text-gray-600">
          No logistics records found
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(l => {
            const booking = l.bookings as any
            const venue = booking?.venues?.name || '—'
            const bookingDate = booking?.date ? new Date(booking.date + 'T12:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
            const isOpen = expanded === l.id

            const hasFlights = l.flight_departure_date || l.flight_return_date
            const hasHotel = l.hotel_name || l.hotel_checkin
            const hasTransport = l.transport_destination || l.transport_pickup_time

            return (
              <div key={l.id} className="rounded-xl border border-dark-400 bg-dark-700 overflow-hidden">
                {/* Header */}
                <button
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-dark-600/40 transition-all text-left"
                  onClick={() => toggle(l.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
                      {(l.artist_name || '?')[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-white">{l.artist_name || 'Unknown Artist'}</p>
                      <p className="text-xs text-gray-500">{venue} · {bookingDate}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-2">
                      {hasFlights && <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"><Plane size={10} /> Flight</span>}
                      {hasHotel && <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20"><Hotel size={10} /> Hotel</span>}
                      {hasTransport && <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"><Car size={10} /> Transport</span>}
                    </div>
                    {isOpen ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 border-t border-dark-500 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                      {/* Artist Info */}
                      <div className="space-y-3">
                        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5"><User size={12} /> Artist Info</h3>
                        <div className="space-y-2 text-sm">
                          {l.id_document && <div><span className="text-gray-500">ID/Passport:</span> <span className="text-white ml-1">{l.id_document}</span></div>}
                          {l.artist_email && (
                            <div className="flex items-center gap-1.5">
                              <Mail size={12} className="text-gray-500" />
                              <a href={`mailto:${l.artist_email}`} className="text-cyan-400 hover:underline">{l.artist_email}</a>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Flights */}
                      <div className="space-y-3">
                        <h3 className="text-xs font-semibold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5"><Plane size={12} /> Flights</h3>
                        {hasFlights ? (
                          <div className="space-y-2 text-sm">
                            {l.flight_departure_date && (
                              <div className="rounded-lg bg-dark-600 p-3">
                                <p className="text-xs text-gray-500 mb-1">Departure</p>
                                <p className="text-white">{new Date(l.flight_departure_date + 'T12:00:00').toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                                {l.flight_departure_time && <p className="text-cyan-400 font-mono">{l.flight_departure_time}</p>}
                              </div>
                            )}
                            {l.flight_return_date && (
                              <div className="rounded-lg bg-dark-600 p-3">
                                <p className="text-xs text-gray-500 mb-1">Return</p>
                                <p className="text-white">{new Date(l.flight_return_date + 'T12:00:00').toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                                {l.flight_return_time && <p className="text-cyan-400 font-mono">{l.flight_return_time}</p>}
                              </div>
                            )}
                          </div>
                        ) : <p className="text-xs text-gray-600 italic">No flight info</p>}
                      </div>

                      {/* Hotel & Transport */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <h3 className="text-xs font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-1.5"><Hotel size={12} /> Hotel</h3>
                          {hasHotel ? (
                            <div className="rounded-lg bg-dark-600 p-3 text-sm space-y-1">
                              {l.hotel_name && <p className="text-white font-medium">{l.hotel_name}</p>}
                              {l.hotel_checkin && <p className="text-xs text-gray-400">Check-in: {new Date(l.hotel_checkin + 'T12:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' })}</p>}
                              {l.hotel_checkout && <p className="text-xs text-gray-400">Check-out: {new Date(l.hotel_checkout + 'T12:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' })}</p>}
                            </div>
                          ) : <p className="text-xs text-gray-600 italic">No hotel info</p>}
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5"><Car size={12} /> Transport</h3>
                          {hasTransport ? (
                            <div className="rounded-lg bg-dark-600 p-3 text-sm space-y-1">
                              {l.transport_pickup_time && <p className="text-white">Pickup: <span className="font-mono text-emerald-400">{l.transport_pickup_time}</span></p>}
                              {l.transport_destination && <p className="text-gray-300">→ {l.transport_destination}</p>}
                              {l.transport_phone && (
                                <div className="flex items-center gap-1.5">
                                  <Phone size={11} className="text-gray-500" />
                                  <span className="text-gray-400">{l.transport_phone}</span>
                                </div>
                              )}
                            </div>
                          ) : <p className="text-xs text-gray-600 italic">No transport info</p>}
                        </div>
                      </div>
                    </div>

                    {l.notes && (
                      <div className="mt-4 rounded-lg bg-dark-600 p-3">
                        <p className="text-xs text-gray-500 mb-1">Notes</p>
                        <p className="text-sm text-gray-300">{l.notes}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
