import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseKey)

export type Venue = {
  id: string
  name: string
  city: string
  country: string
}

export type Booking = {
  id: string
  date: string
  venue_id: string
  headline_artist: string
  all_artists: string
  fee: string
  talent_buyer: string
  agency: string
  status: string
  notes: string
  hotel: boolean
  rider_tech: boolean
  venues?: Venue
}

export type WeeklySchedule = {
  id: string
  date: string
  day_of_week: string
  venue_id: string
  opener: string
  headliner: string
  notes: string
  venues?: Venue
}

export type Agency = {
  id: string
  name: string
  contact_name: string
  email: string
  notes: string
}

export type DjPayment = {
  id: string
  date: string
  dj_name: string
  venue_id: string
  amount: number
  currency: string
  status: string
  doc_rut: boolean
  doc_cuenta_cobro: boolean
  doc_cert_bancario: boolean
  week_submitted: boolean
  notes: string
  created_at: string
  venues?: Venue
}

export type Logistics = {
  id: string
  booking_id: string
  artist_name: string
  id_document: string
  flight_departure_date: string
  flight_return_date: string
  flight_departure_time: string
  flight_return_time: string
  artist_email: string
  hotel_name: string
  hotel_checkin: string
  hotel_checkout: string
  transport_pickup_time: string
  transport_destination: string
  transport_phone: string
  notes: string
  created_at: string
  bookings?: Booking
}

export type EventFinancial = {
  id: string
  booking_id: string
  date: string
  venue_id: string
  revenue: number
  dj_fees: number
  production_costs: number
  other_expenses: number
  currency: string
  notes: string
  created_at: string
  venues?: Venue
  bookings?: Booking
}
