import L from 'leaflet'
import { ExternalLink, Map as MapIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  MapContainer,
  Marker,
  Popup,
  Polyline,
  TileLayer,
  useMap,
} from 'react-leaflet'
import type { DayId, LocationCategory, MapLocation, TripData, TripUpdater } from '../types/trip'
import { EditableText } from './EditableText'
import { SectionHeading } from './SectionHeading'
import { StatusBadge } from './StatusBadge'

interface Props {
  trip: TripData
  updateTrip: (updater: TripUpdater) => void
}

type DayFilter = 'all' | DayId

const CATEGORY_COLORS: Record<LocationCategory, string> = {
  accommodation: '#d4d4d4',
  attraction: '#ffffff',
  food: '#e0b45a',
  shopping: '#9ca3af',
  transport: '#6b7280',
  workshop: '#a3a3a3',
  meeting: '#e0b45a',
}

const CATEGORY_LABELS: Record<LocationCategory, string> = {
  accommodation: '住宿',
  attraction: '景點',
  food: '美食',
  shopping: '購物',
  transport: '交通',
  workshop: '體驗',
  meeting: '會合',
}

function createIcon(category: LocationCategory) {
  const color = CATEGORY_COLORS[category]
  return L.divIcon({
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -24],
    html: `<div class="marker-pin" style="background:${color}"><span>◆</span></div>`,
  })
}

function FitBounds({ locations }: { locations: MapLocation[] }) {
  const map = useMap()
  useEffect(() => {
    if (!locations.length) return
    const bounds = L.latLngBounds(locations.map((l) => [l.lat, l.lng]))
    map.invalidateSize()
    map.fitBounds(bounds.pad(0.18))
    const timer = window.setTimeout(() => map.invalidateSize(), 120)
    return () => window.clearTimeout(timer)
  }, [locations, map])
  return null
}

function matchesDay(location: MapLocation, filter: DayFilter) {
  if (filter === 'all') return true
  return Array.isArray(location.day)
    ? location.day.includes(filter)
    : location.day === filter
}

const DAY1_ROUTE_IDS = ['loc-meeting', 'loc-haruna', 'loc-haruna-lake', 'loc-yoshimoto']
const DAY2_ROUTE_IDS = [
  'loc-yoshimoto',
  'loc-okushima',
  'loc-shima-dam',
  'loc-atelier',
  'loc-yakushido',
  'loc-sekizenkan',
]
const DAY3_ROUTE_IDS = [
  'loc-mugendai',
  'loc-harajuku',
  'loc-takeshita',
  'loc-cat-street',
  'loc-omotesando',
  'loc-new-hills',
]

export function InteractiveMap({ trip, updateTrip }: Props) {
  const [filter, setFilter] = useState<DayFilter>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mapReady, setMapReady] = useState(false)

  const filtered = useMemo(
    () => trip.locations.filter((loc) => matchesDay(loc, filter)),
    [trip.locations, filter],
  )

  const selected = trip.locations.find((l) => l.id === selectedId) ?? filtered[0] ?? null

  const routePoints = useMemo(() => {
    const ids =
      filter === 1
        ? DAY1_ROUTE_IDS
        : filter === 2
          ? DAY2_ROUTE_IDS
          : filter === 3
            ? DAY3_ROUTE_IDS
            : []
    return ids
      .map((id) => trip.locations.find((l) => l.id === id))
      .filter((l): l is MapLocation => Boolean(l))
      .map((l) => [l.lat, l.lng] as [number, number])
  }, [filter, trip.locations])

  const updateMeetingPoint = (field: 'nameZh' | 'address' | 'note', value: string) => {
    updateTrip((prev) => ({
      ...prev,
      locations: prev.locations.map((loc) => {
        if (loc.id !== 'loc-meeting') return loc
        const next = { ...loc, [field]: value, verified: false }
        if (field === 'address' || field === 'nameZh') {
          const query = field === 'address' ? value || next.nameZh : next.address || value
          next.googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
        }
        return next
      }),
    }))
  }

  return (
    <section
      id="map"
      className="mx-auto mt-16 max-w-xl scroll-mt-24 px-5 sm:px-8 lg:max-w-3xl lg:px-10"
    >
      <SectionHeading
        eyebrow="Interactive Map"
        title="互動地圖"
        description="按日子篩選景點，點擊標記睇詳情。群馬路段可顯示建議行車路線（示意）。"
      />

      <div className="mb-5 flex gap-5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {(
          [
            ['all', '全部'],
            [1, 'Day 1'],
            [2, 'Day 2'],
            [3, 'Day 3'],
            [4, 'Day 4'],
          ] as const
        ).map(([value, label], index) => (
          <button
            key={String(value)}
            type="button"
            onClick={() => setFilter(value)}
            data-active={filter === value}
            className={`underline-tab shrink-0 text-[15px] transition ${
              filter === value ? 'font-medium text-white' : 'text-ink-400 hover:text-ink-100'
            }`}
          >
            {label}
            <sup className="ml-0.5 text-[10px] text-ink-500">{index === 0 ? filtered.length : ''}</sup>
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-3 text-xs text-ink-400">
        {(Object.keys(CATEGORY_LABELS) as LocationCategory[]).map((key) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ background: CATEGORY_COLORS[key] }}
            />
            {CATEGORY_LABELS[key]}
          </span>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="overflow-hidden rounded-[18px] bg-panel lg:sticky lg:top-4">
          <div className="relative aspect-[4/3] w-full min-h-[320px] sm:aspect-auto sm:h-[520px]">
            {!mapReady ? (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-ink-900 text-sm text-ink-400">
                <MapIcon className="mr-2 h-4 w-4 animate-pulse" strokeWidth={1.75} />
                地圖載入中…
              </div>
            ) : null}
            <MapContainer
              center={[36.2, 139.4]}
              zoom={7}
              className="absolute inset-0 z-0 !h-full !w-full"
              scrollWheelZoom={false}
              whenReady={() => setMapReady(true)}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />
              <FitBounds locations={filtered} />
              {routePoints.length > 1 ? (
                <Polyline
                  positions={routePoints}
                  pathOptions={{
                    color: '#ffffff',
                    weight: 2.5,
                    opacity: 0.7,
                    dashArray: '8 10',
                  }}
                />
              ) : null}
              {filtered.map((loc) => (
                <Marker
                  key={loc.id}
                  position={[loc.lat, loc.lng]}
                  icon={createIcon(loc.category)}
                  eventHandlers={{
                    click: () => setSelectedId(loc.id),
                  }}
                >
                  <Popup>
                    <strong>{loc.nameZh}</strong>
                    {loc.nameJa ? <div>{loc.nameJa}</div> : null}
                    <div className="mt-1">{CATEGORY_LABELS[loc.category]}</div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>

        <div className="rounded-[18px] bg-panel p-4">
          {selected ? (
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-2.5 py-1 text-[11px] font-medium text-black"
                  style={{ background: CATEGORY_COLORS[selected.category] }}
                >
                  {CATEGORY_LABELS[selected.category]}
                </span>
                <StatusBadge status={selected.verified ? 'confirmed' : 'unconfirmed'} />
              </div>
              <h3 className="font-display text-xl font-semibold text-white">{selected.nameZh}</h3>
              {selected.nameJa ? (
                <p className="text-sm text-ink-400">{selected.nameJa}</p>
              ) : null}
              {selected.nameEn ? (
                <p className="text-xs text-ink-500">{selected.nameEn}</p>
              ) : null}
              {selected.address ? (
                <p className="mt-3 text-sm leading-relaxed text-ink-100">{selected.address}</p>
              ) : null}
              {selected.description ? (
                <p className="mt-2 text-sm leading-relaxed text-ink-300">
                  {selected.description}
                </p>
              ) : null}
              {selected.note ? (
                <p className="mt-2 rounded-2xl bg-warn-bg px-3 py-2 text-xs leading-relaxed text-warn">
                  {selected.note}
                </p>
              ) : null}
              <a
                href={selected.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-sm font-medium text-black transition hover:bg-ink-100"
              >
                Google Maps 路線
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
              </a>

              {selected.id === 'loc-meeting' ? (
                <details className="mt-4 rounded-2xl bg-panel-2 p-3">
                  <summary className="cursor-pointer text-xs font-medium text-ink-300">
                    編輯會合點資料
                  </summary>
                  <div className="mt-3 space-y-3">
                    <EditableText
                      label="名稱"
                      value={selected.nameZh}
                      onSave={(v) => updateMeetingPoint('nameZh', v)}
                    />
                    <EditableText
                      label="地址／說明"
                      value={selected.address ?? ''}
                      onSave={(v) => updateMeetingPoint('address', v)}
                    />
                    <EditableText
                      label="備註"
                      value={selected.note ?? ''}
                      multiline
                      onSave={(v) => updateMeetingPoint('note', v)}
                    />
                  </div>
                </details>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-ink-500">請選擇地圖上的地點。</p>
          )}

          <ul className="mt-5 max-h-40 space-y-2 overflow-y-auto border-t border-line pt-4">
            {filtered.map((loc) => (
              <li key={loc.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(loc.id)}
                  className={`w-full rounded-xl px-2 py-1.5 text-left text-sm transition ${
                    selected?.id === loc.id
                      ? 'bg-white text-black'
                      : 'text-ink-300 hover:bg-panel-2 hover:text-white'
                  }`}
                >
                  {loc.nameZh}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
