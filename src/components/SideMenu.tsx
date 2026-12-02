import { X } from 'lucide-react'
import { useEffect } from 'react'
import type { TripData } from '../types/trip'

interface Props {
  open: boolean
  onClose: () => void
  trip: TripData
}

const primaryLinks = [
  { href: '#overview', label: '概覽', meta: 'Overview' },
  { href: '#itinerary', label: '詳細行程', meta: 'Itinerary' },
  { href: '#map', label: '互動地圖', meta: 'Map' },
  { href: '#food', label: '美食指南', meta: 'Food' },
  { href: '#souvenirs', label: '手信清單', meta: 'Souvenirs' },
  { href: '#info', label: '重要資訊', meta: 'Info' },
]

export function SideMenu({ open, onClose, trip }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  const go = (href: string) => {
    onClose()
    window.requestAnimationFrame(() => {
      const id = href.replace('#', '')
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    })
  }

  return (
    <div
      className={`fixed inset-0 z-50 transition ${
        open ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      aria-hidden={!open}
    >
      <button
        type="button"
        aria-label="關閉選單"
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="導覽選單"
        className={`absolute bottom-3 right-3 top-3 flex w-[min(20.5rem,calc(100%-1.5rem))] max-w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-[28px] border border-white/10 bg-panel shadow-[0_24px_80px_rgb(0_0_0_/_0.55)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? 'translate-x-0' : 'translate-x-[110%]'
        }`}
      >
        <div className="flex items-start justify-between gap-3 px-5 pb-4 pt-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-ink-500">Menu</p>
            <p className="mt-2 font-display text-xl font-semibold tracking-tight text-white">
              {trip.title}
            </p>
            <p className="mt-1 text-sm text-ink-400">{trip.dateRange}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-panel-2 text-white transition hover:bg-ink-700"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>
        </div>

        <div className="mx-5 border-t border-white/15" />

        <nav className="flex-1 overflow-y-auto px-2 py-2">
          <p className="px-3 pb-2 pt-3 text-[11px] uppercase tracking-[0.18em] text-ink-500">
            Sections
          </p>
          <ul>
            {primaryLinks.map((link) => (
              <li key={link.href} className="border-b border-white/10 last:border-b-0">
                <button
                  type="button"
                  onClick={() => go(link.href)}
                  className="flex w-full items-center justify-between px-3 py-3.5 text-left transition hover:bg-white/[0.04]"
                >
                  <span className="text-[15px] font-medium text-white">{link.label}</span>
                  <span className="text-xs text-ink-500">{link.meta}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="mx-3 my-3 border-t border-white/15" />

          <p className="px-3 pb-2 pt-1 text-[11px] uppercase tracking-[0.18em] text-ink-500">
            Days
          </p>
          <ul>
            {trip.days.map((day) => (
              <li key={day.id} className="border-b border-white/10 last:border-b-0">
                <button
                  type="button"
                  onClick={() => go(`#day-${day.id}`)}
                  className="flex w-full items-center justify-between gap-3 px-3 py-3.5 text-left transition hover:bg-white/[0.04]"
                >
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium text-white">
                      Day {day.id}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-ink-400">
                      {day.locationSummary}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-ink-500">
                    {day.date.slice(5).replace('-', '/')}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="mx-3 my-3 border-t border-white/15" />

          <div className="px-3 py-3">
            <p className="text-[11px] uppercase tracking-[0.18em] text-ink-500">Status</p>
            <p className="mt-2 text-sm text-ink-300">資料以本機儲存</p>
            <p className="mt-1 text-xs text-ink-500">未核實項目已標示「待確認」</p>
          </div>
        </nav>
      </aside>
    </div>
  )
}
