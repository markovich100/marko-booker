import React, { useEffect, useState } from 'react'
import { supabase, WeeklySchedule, Venue } from '../lib/supabase'
import { ChevronLeft, ChevronRight, Music2 } from 'lucide-react'

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

function getWeekDates(base: Date) {
  const start = new Date(base)
  start.setDate(base.getDate() - base.getDay())
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return d
  })
}

function fmt(d: Date) {
  return d.toISOString().split('T')[0]
}

const VENUE_COLORS = [
  'border-purple-500/40 bg-purple-500/10 text-purple-300',
  'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
  'border-pink-500/40 bg-pink-500/10 text-pink-300',
  'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  'border-yellow-500/40 bg-yellow-500/10 text-yellow-300',
]

export default function WeeklySchedule() {
  const [schedules, setSchedules] = useState<WeeklySchedule[]>([])
  const [bookings, setBookings] = useState<any[]>([])
  const [venues, setVenues] = useState<Venue[]>([])
  const [weekBase, setWeekBase] = useState(new Date())
  const [loading, setLoading] = useState(true)

  const days = getWeekDates(weekBase)
  const start = fmt(days[0])
  const end = fmt(days[6])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const [s, b, v] = await Promise.all([
        supabase.from('weekly_schedule').select('*, venues(*)').gte('date', start).lte('date', end),
        supabase.from('bookings').select('*, venues(*)').gte('date', start).lte('date', end),
        supabase.from('venues').select('*').order('name'),
      ])
      setSchedules(s.data || [])
      setBookings(b.data || [])
      setVenues(v.data || [])
      setLoading(false)
    }
    load()
  }, [start, end])

  const venueColor = (id: string) => {
    const idx = venues.findIndex(v => v.id === id)
    return VENUE_COLORS[idx % VENUE_COLORS.length] || VENUE_COLORS[0]
  }

  const prev = () => { const d = new Date(weekBase); d.setDate(d.getDate() - 7); setWeekBase(d) }
  const next = () => { const d = new Date(weekBase); d.setDate(d.getDate() + 7); setWeekBase(d) }
  const today = () => setWeekBase(new Date())

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Weekly Schedule</h1>
          <p className="text-gray-500 text-sm">
            {days[0].toLocaleDateString('en', { month: 'short', day: 'numeric' })} – {days[6].toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={prev} className="p-2 rounded-lg bg-dark-700 border border-dark-400 text-gray-400 hover:text-white hover:border-purple-500/40 transition-all">
            <ChevronLeft size={16} />
          </button>
          <button onClick={today} className="px-3 py-2 rounded-lg bg-dark-700 border border-dark-400 text-gray-400 text-sm hover:text-white hover:border-purple-500/40 transition-all">
            Today
          </button>
          <button onClick={next} className="p-2 rounded-lg bg-dark-700 border border-dark-400 text-gray-400 hover:text-white hover:border-purple-500/40 transition-all">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Venue Legend */}
      {venues.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {venues.map((v, i) => (
            <span key={v.id} className={`text-xs px-2.5 py-1 rounded-full border ${VENUE_COLORS[i % VENUE_COLORS.length]}`}>
              {v.name}
            </span>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {days.map((day, i) => {
            const dayStr = fmt(day)
            const isToday = dayStr === fmt(new Date())
            const daySchedules = schedules.filter(s => s.date === dayStr)
            const dayBookings = bookings.filter(b => b.date === dayStr)
            const hasEvents = daySchedules.length > 0 || dayBookings.length > 0

            return (
              <div key={i} className={`rounded-xl border min-h-[180px] p-3 transition-all
                ${isToday ? 'border-purple-500/50 bg-purple-500/5' : 'border-dark-400 bg-dark-700'}
              `}>
                <div className="mb-3">
                  <p className={`text-xs font-semibold uppercase tracking-wider ${isToday ? 'text-purple-400' : 'text-gray-500'}`}>
                    {DAYS[i].slice(0,3)}
                  </p>
                  <p className={`text-xl font-bold ${isToday ? 'text-white' : 'text-gray-300'}`}>
                    {day.getDate()}
                  </p>
                </div>

                <div className="space-y-2">
                  {dayBookings.map(b => (
                    <div key={b.id} className={`rounded-lg border p-2 ${venueColor(b.venue_id)}`}>
                      <p className="text-xs font-semibold leading-tight">{b.headline_artist}</p>
                      <p className="text-xs opacity-70 leading-tight truncate">{(b.venues as any)?.name}</p>
                      {b.fee && <p className="text-xs font-mono opacity-60 mt-0.5">{b.fee}</p>}
                    </div>
                  ))}
                  {daySchedules.map(s => (
                    <div key={s.id} className={`rounded-lg border p-2 ${venueColor(s.venue_id)}`}>
                      {s.headliner && (
                        <div className="flex items-center gap-1">
                          <Music2 size={10} className="opacity-70" />
                          <p className="text-xs font-semibold leading-tight truncate">{s.headliner}</p>
                        </div>
                      )}
                      {s.opener && <p className="text-xs opacity-60 leading-tight truncate">↑ {s.opener}</p>}
                      <p className="text-xs opacity-50 leading-tight truncate">{(s.venues as any)?.name}</p>
                    </div>
                  ))}
                  {!hasEvents && (
                    <p className="text-xs text-gray-700 italic">—</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
