import {
  CalendarDays,
  Heart,
  Home,
  LayoutGrid,
  UserRound,
} from 'lucide-react'
import { useEffect, useState } from 'react'

const items = [
  { href: '#overview', id: 'overview', icon: Home, label: '概覽' },
  { href: '#itinerary', id: 'itinerary', icon: CalendarDays, label: '行程' },
  { href: '#food', id: 'food', icon: Heart, label: '美食' },
  { href: '#map', id: 'map', icon: LayoutGrid, label: '地圖' },
  { href: '#info', id: 'info', icon: UserRound, label: '資訊' },
]

export function MobileNav() {
  const [active, setActive] = useState('overview')

  useEffect(() => {
    const ids = items.map((item) => item.id)
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target?.id) setActive(visible.target.id)
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
    )

    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex w-full max-w-full justify-center px-4"
      aria-label="主要導覽"
    >
      <ul className="glass-nav pointer-events-auto flex max-w-full items-center gap-1 rounded-full px-2 py-2">
        {items.map(({ href, id, icon: Icon, label }) => {
          const isActive = active === id
          return (
            <li key={href}>
              <a
                href={href}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActive(id)}
                className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
                  isActive
                    ? 'bg-white text-black shadow-[0_4px_16px_rgb(255_255_255_/_0.18)]'
                    : 'text-ink-300 hover:text-white'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
