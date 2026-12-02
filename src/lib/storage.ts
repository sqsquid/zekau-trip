import { SAMPLE_TRIP } from '../data/sampleData'
import type { TripData } from '../types/trip'
import { isSupabaseConfigured, supabase, TRIP_ROW_ID } from './supabase'

export const STORAGE_KEY = 'zekau-trip-dark-v1'

/**
 * Persistence layer.
 * Local adapter for offline/dev; Supabase adapter when env keys are set.
 */
export interface TripRepository {
  getTrip: () => Promise<TripData>
  saveTrip: (data: TripData) => Promise<void>
  resetTrip: () => Promise<TripData>
}

/**
 * Merge stored user state onto the latest sample defaults.
 * On version bump we refresh catalogue data (foods, locations, etc.)
 * but keep checklist ticks, notes, day edits and transport edits.
 */
function mergeWithSample(stored: Partial<TripData> | null): TripData {
  if (!stored) return structuredClone(SAMPLE_TRIP)

  const base = structuredClone(SAMPLE_TRIP)
  const versionChanged = stored.version !== SAMPLE_TRIP.version

  if (!versionChanged) {
    return {
      ...base,
      ...stored,
      version: SAMPLE_TRIP.version,
      title: stored.title ?? base.title,
      titleEn: stored.titleEn ?? base.titleEn,
      tagline: stored.tagline ?? base.tagline,
      days: stored.days?.length ? stored.days : base.days,
      locations: stored.locations?.length ? stored.locations : base.locations,
      foods: stored.foods?.length ? stored.foods : base.foods,
      souvenirs: stored.souvenirs?.length ? stored.souvenirs : base.souvenirs,
      checklist: stored.checklist?.length ? stored.checklist : base.checklist,
      accommodations: stored.accommodations?.length
        ? stored.accommodations
        : base.accommodations,
      transport: stored.transport?.length ? stored.transport : base.transport,
      emergencyContacts: stored.emergencyContacts?.length
        ? stored.emergencyContacts
        : base.emergencyContacts,
      shoppingSpots: stored.shoppingSpots?.length
        ? stored.shoppingSpots
        : base.shoppingSpots,
      foodTried: stored.foodTried ?? {},
      souvenirsBought: stored.souvenirsBought ?? {},
      checklistDone: stored.checklistDone ?? {},
      flight: stored.flight ?? base.flight,
      workshop: stored.workshop ?? base.workshop,
      generalNotes: stored.generalNotes ?? base.generalNotes,
    }
  }

  // Version bump: take fresh catalogue, preserve user progress + editable fields.
  return {
    ...base,
    days: stored.days?.length
      ? stored.days.map((day) => {
          const fresh = base.days.find((d) => d.id === day.id)
          return fresh ? { ...day, coverImage: fresh.coverImage, title: day.title } : day
        })
      : base.days,
    transport: stored.transport?.length ? stored.transport : base.transport,
    emergencyContacts: stored.emergencyContacts?.length
      ? stored.emergencyContacts.map((contact) => {
          const fresh = base.emergencyContacts.find((c) => c.id === contact.id)
          return fresh ? { ...fresh, value: contact.value, status: contact.status } : contact
        })
      : base.emergencyContacts,
    locations: base.locations.map((loc) => {
      if (loc.id !== 'loc-meeting') return loc
      const saved = stored.locations?.find((l) => l.id === 'loc-meeting')
      return saved
        ? {
            ...loc,
            nameZh: saved.nameZh || loc.nameZh,
            address: saved.address || loc.address,
            note: saved.note || loc.note,
            googleMapsUrl: saved.googleMapsUrl || loc.googleMapsUrl,
            verified: false,
          }
        : loc
    }),
    foodTried: stored.foodTried ?? {},
    souvenirsBought: stored.souvenirsBought ?? {},
    checklistDone: stored.checklistDone ?? {},
    generalNotes: stored.generalNotes ?? base.generalNotes,
    flight: stored.flight
      ? { ...base.flight, ...stored.flight, status: stored.flight.status }
      : base.flight,
  }
}

export const localTripRepository: TripRepository = {
  async getTrip() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return structuredClone(SAMPLE_TRIP)
      const merged = mergeWithSample(JSON.parse(raw) as Partial<TripData>)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
      return merged
    } catch {
      return structuredClone(SAMPLE_TRIP)
    }
  },

  async saveTrip(data: TripData) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  },

  async resetTrip() {
    const fresh = structuredClone(SAMPLE_TRIP)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh))
    return fresh
  },
}

export const supabaseTripRepository: TripRepository = {
  async getTrip() {
    if (!supabase) return localTripRepository.getTrip()

    const { data, error } = await supabase
      .from('trip_state')
      .select('data')
      .eq('id', TRIP_ROW_ID)
      .maybeSingle()

    if (error) throw error

    if (!data?.data) {
      // First run: seed cloud from sample (or migrate local edits if present).
      let seed = structuredClone(SAMPLE_TRIP)
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) seed = mergeWithSample(JSON.parse(raw) as Partial<TripData>)
      } catch {
        // ignore local parse errors
      }

      const { error: insertError } = await supabase.from('trip_state').upsert({
        id: TRIP_ROW_ID,
        data: seed,
        updated_at: new Date().toISOString(),
      })
      if (insertError) throw insertError
      return seed
    }

    return mergeWithSample(data.data as Partial<TripData>)
  },

  async saveTrip(trip: TripData) {
    if (!supabase) {
      await localTripRepository.saveTrip(trip)
      return
    }

    const { error } = await supabase.from('trip_state').upsert({
      id: TRIP_ROW_ID,
      data: trip,
      updated_at: new Date().toISOString(),
    })
    if (error) throw error

    // Keep a local cache so reloads stay snappy offline.
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trip))
    } catch {
      // ignore quota errors
    }
  },

  async resetTrip() {
    const fresh = structuredClone(SAMPLE_TRIP)
    await this.saveTrip(fresh)
    return fresh
  },
}

export const tripRepository: TripRepository = isSupabaseConfigured
  ? supabaseTripRepository
  : localTripRepository
