import { Menu, Search, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import type { TripData } from '../types/trip'
import { SideMenu } from './SideMenu'

interface Props {
  trip: TripData
  saving: boolean
}

const tabs = [
  { href: '#itinerary', label: '行程', count: 4 },
  { href: '#map', label: '地圖', count: 1 },
  { href: '#food', label: '美食', count: 6 },
  { href: '#souvenirs', label: '手信', count: 8 },
  { href: '#info', label: '資訊', count: 3 },
]

export function Header({ trip, saving }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <header className="relative isolate w-full pt-6 pb-2">
        <div className="page-frame">
          <div className="flex w-full min-w-0 items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="break-words font-display text-[1.75rem] font-semibold leading-[1.15] tracking-tight text-white sm:text-[2.35rem]">
                {trip.title}
              </h1>
              <p className="mt-3 break-words text-sm text-ink-300 sm:text-[15px]">
                {trip.titleEn}
              </p>
              <p className="mt-3 text-xs tracking-wide text-ink-500">{trip.dateRange}</p>
            </div>

            <button
              type="button"
              aria-label="開啟選單"
              aria-expanded={menuOpen}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-panel-2 text-white transition hover:bg-ink-700"
              onClick={() => setMenuOpen(true)}
            >
              <Menu className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>
          </div>

          <div className="mt-8 flex w-full min-w-0 items-center gap-3 border-b border-white/25 pb-3">
            <Search className="h-4 w-4 shrink-0 text-white" strokeWidth={1.75} />
            <div className="min-w-0 flex-1 truncate text-sm text-ink-400">
              {saving ? '儲存中…' : 'Search days, food, places'}
            </div>
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-white" strokeWidth={1.75} />
          </div>

          <nav className="mt-6 -mx-1 flex w-[calc(100%+0.5rem)] gap-6 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {tabs.map((tab, index) => (
              <a
                key={tab.href}
                href={tab.href}
                data-active={index === 0}
                className={`underline-tab shrink-0 text-[15px] transition ${
                  index === 0 ? 'font-medium text-white' : 'text-ink-400 hover:text-ink-100'
                }`}
              >
                {tab.label}
                <sup className="ml-0.5 text-[10px] text-ink-500">{tab.count}</sup>
              </a>
            ))}
          </nav>
        </div>
      </header>

      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} trip={trip} />
    </>
  )
}
