import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null

export const TRIP_ROW_ID = 'main'
export const TRIP_IMAGES_BUCKET = 'trip-images'

/** Upload an image file to Supabase Storage; returns a public URL. */
export async function uploadTripImage(file: File): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase is not configured.')
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
  const path = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext || 'jpg'}`

  const { error } = await supabase.storage.from(TRIP_IMAGES_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || 'image/jpeg',
  })
  if (error) throw error

  const { data } = supabase.storage.from(TRIP_IMAGES_BUCKET).getPublicUrl(path)
  if (!data.publicUrl) throw new Error('Failed to get public image URL.')
  return data.publicUrl
}
