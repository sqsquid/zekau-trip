export type ConfirmationStatus = 'confirmed' | 'unconfirmed'

export type TimeOfDay = 'morning' | 'noon' | 'afternoon' | 'evening'

export type LocationCategory =
  | 'accommodation'
  | 'attraction'
  | 'food'
  | 'shopping'
  | 'transport'
  | 'workshop'
  | 'meeting'

export type DayId = 1 | 2 | 3 | 4

export interface Activity {
  id: string
  title: string
  description: string
  notes: string
  status: ConfirmationStatus
  timeHint?: string
}

export interface DaySection {
  timeOfDay: TimeOfDay
  label: string
  activities: Activity[]
}

export interface DayPlan {
  id: DayId
  date: string
  weekday: string
  title: string
  subtitle: string
  route: string
  mainPlan: string
  locationSummary: string
  sections: DaySection[]
  notes: string
  coverImage: string
}

export interface MapLocation {
  id: string
  nameZh: string
  nameJa?: string
  nameEn?: string
  day: DayId | DayId[]
  category: LocationCategory
  lat: number
  lng: number
  address?: string
  description?: string
  googleMapsUrl: string
  verified: boolean
  note?: string
}

export interface FoodItem {
  id: string
  nameZh: string
  nameJa: string
  nameEn: string
  description: string
  tip: string
  image: string
  shopHint?: string
  shopVerified: boolean
}

export interface SouvenirItem {
  id: string
  nameZh: string
  nameJa: string
  description: string
  image: string
  shopHints: string[]
  verified: boolean
}

export interface ChecklistItem {
  id: string
  label: string
  category: string
  status: ConfirmationStatus
}

export interface Accommodation {
  id: string
  nameZh: string
  nameJa: string
  nameEn: string
  address: string
  addressJa?: string
  nights: string
  checkIn?: string
  checkOut?: string
  googleMapsUrl: string
  notes: string[]
  status: ConfirmationStatus
}

export interface FlightInfo {
  date: string
  departureTime: string
  airport: string
  terminal: string
  destination: string
  arrivalPerson?: string
  arrivalTime?: string
  notes: string[]
  status: ConfirmationStatus
}

export interface TransportInfo {
  id: string
  title: string
  details: string
  status: ConfirmationStatus
  editable: boolean
}

export interface WorkshopInfo {
  nameZh: string
  nameJa: string
  nameEn: string
  time: string
  address: string
  googleMapsUrl: string
  notes: string[]
  status: ConfirmationStatus
}

export interface EmergencyContact {
  id: string
  label: string
  value: string
  status: ConfirmationStatus
}

export interface ShoppingSpot {
  id: string
  nameZh: string
  nameJa?: string
  nameEn?: string
  description: string
  image: string
}

export interface TripData {
  version: number
  title: string
  titleEn: string
  tagline: string
  dates: string
  dateRange: string
  heroImage: string
  days: DayPlan[]
  locations: MapLocation[]
  foods: FoodItem[]
  souvenirs: SouvenirItem[]
  checklist: ChecklistItem[]
  accommodations: Accommodation[]
  flight: FlightInfo
  transport: TransportInfo[]
  workshop: WorkshopInfo
  emergencyContacts: EmergencyContact[]
  shoppingSpots: ShoppingSpot[]
  generalNotes: string
  foodTried: Record<string, boolean>
  souvenirsBought: Record<string, boolean>
  checklistDone: Record<string, boolean>
}

export type TripUpdater = (prev: TripData) => TripData
