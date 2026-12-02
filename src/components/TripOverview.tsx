import { ArrowUpRight, Building2, CarFront, PlaneTakeoff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { TripData, TripUpdater } from '../types/trip'
import { StatusBadge, nextStatus } from './StatusBadge'

interface Props {
  trip: TripData
  updateTrip: (updater: TripUpdater) => void
}

export function TripOverview({ trip, updateTrip }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return

    const updateActive = () => {
      const slides = [...scroller.querySelectorAll<HTMLElement>('[data-day-slide]')]
      if (!slides.length) return
      const center = scroller.scrollLeft + scroller.clientWidth / 2
      let best = 0
      let bestDist = Number.POSITIVE_INFINITY
      slides.forEach((slide, index) => {
        const slideCenter = slide.offsetLeft + slide.offsetWidth / 2
        const dist = Math.abs(slideCenter - center)
        if (dist < bestDist) {
          bestDist = dist
          best = index
        }
      })
      setActive(best)
    }

    updateActive()
    scroller.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive)
    return () => {
      scroller.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
    }
  }, [trip.days.length])

  const goTo = (index: number) => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const slide = scroller.querySelectorAll<HTMLElement>('[data-day-slide]')[index]
    slide?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    setActive(index)
  }

  return (
    <section id="overview" className="scroll-mt-8">
      <div className="page-frame mt-8 w-full min-w-0">
        <div
          ref={scrollerRef}
          className="flex w-full snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ WebkitOverflowScrolling: 'touch' }}
          aria-label="行程日子輪播"
        >
          {trip.days.map((day, index) => (
            <a
              key={day.id}
              href={`#day-${day.id}`}
              data-day-slide
              className="photo-card group relative block w-full min-w-full shrink-0 snap-center animate-fade-up"
              style={{ animationDelay: `${index * 0.06}s` }}
            >
              <div className="photo-card-media aspect-[4/5] sm:aspect-[16/11]">
                <img src={day.coverImage} alt="" loading={index === 0 ? 'eager' : 'lazy'} />
                <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/70" />

                <div className="absolute left-5 right-14 top-5 sm:left-6 sm:top-6">
                  <h3 className="font-display text-[1.35rem] font-semibold uppercase leading-tight tracking-[0.04em] text-white sm:text-[1.6rem]">
                    {day.locationSummary}
                  </h3>
                  <p className="mt-2 text-sm text-white/80">
                    Day {day.id} · {day.date.slice(5).replace('-', '/')} · {day.weekday}
                  </p>
                </div>

                <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition group-hover:bg-white group-hover:text-black">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </span>

                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 sm:bottom-6 sm:left-6 sm:right-6">
                  <p className="max-w-[70%] text-sm leading-relaxed text-white/85">
                    {day.mainPlan}
                  </p>
                  <div className="text-right">
                    <p className="text-[11px] text-white/65">Day {day.id}</p>
                    <p className="mt-0.5 text-lg font-semibold text-white">
                      {day.date.slice(5).replace('-', '/')}
                    </p>
                  </div>
                </div>
              </div>
            </a>
          ))}
        </div>

        <div
          className="mt-4 flex items-center justify-center gap-2"
          role="tablist"
          aria-label="行程頁碼"
        >
          {trip.days.map((day, index) => (
            <button
              key={day.id}
              type="button"
              role="tab"
              aria-selected={active === index}
              aria-label={`Day ${day.id}`}
              onClick={() => goTo(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                active === index
                  ? 'w-6 bg-white'
                  : 'w-2 bg-white/30 hover:bg-white/55'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="page-frame mt-8 grid gap-3 sm:grid-cols-3">
        <article className="rounded-[18px] bg-panel p-5">
          <div className="mb-4 flex items-center gap-2 text-ink-300">
            <Building2 className="h-4 w-4" strokeWidth={1.75} />
            <h3 className="text-sm font-medium text-white">住宿</h3>
          </div>
          <ul className="space-y-3">
            {trip.accommodations.map((acc) => (
              <li key={acc.id} className="rounded-2xl bg-panel-2 p-3">
                <div className="mb-1 flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-white">{acc.nameZh}</p>
                  <StatusBadge
                    status={acc.status}
                    onToggle={() =>
                      updateTrip((prev) => ({
                        ...prev,
                        accommodations: prev.accommodations.map((item) =>
                          item.id === acc.id
                            ? { ...item, status: nextStatus(item.status) }
                            : item,
                        ),
                      }))
                    }
                  />
                </div>
                <p className="text-xs text-ink-400">{acc.nights}</p>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-[18px] bg-panel p-5">
          <div className="mb-4 flex items-center gap-2 text-ink-300">
            <CarFront className="h-4 w-4" strokeWidth={1.75} />
            <h3 className="text-sm font-medium text-white">交通重點</h3>
          </div>
          <ul className="space-y-3">
            {trip.transport.map((item) => (
              <li key={item.id} className="rounded-2xl bg-panel-2 p-3">
                <div className="mb-1 flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-white">{item.title}</p>
                  <StatusBadge
                    status={item.status}
                    onToggle={() =>
                      updateTrip((prev) => ({
                        ...prev,
                        transport: prev.transport.map((row) =>
                          row.id === item.id
                            ? { ...row, status: nextStatus(row.status) }
                            : row,
                        ),
                      }))
                    }
                  />
                </div>
                <p className="text-xs leading-relaxed text-ink-400">{item.details}</p>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-[18px] bg-panel p-5">
          <div className="mb-4 flex items-center gap-2 text-ink-300">
            <PlaneTakeoff className="h-4 w-4" strokeWidth={1.75} />
            <h3 className="text-sm font-medium text-white">航班</h3>
          </div>
          <div className="rounded-2xl bg-panel-2 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-white">回程 · 12月12日</p>
              <StatusBadge
                status={trip.flight.status}
                onToggle={() =>
                  updateTrip((prev) => ({
                    ...prev,
                    flight: {
                      ...prev.flight,
                      status: nextStatus(prev.flight.status),
                    },
                  }))
                }
              />
            </div>
            <p className="text-sm text-ink-100">
              {trip.flight.departureTime} ｜ {trip.flight.terminal}
            </p>
            <p className="mt-1 text-xs text-ink-400">
              {trip.flight.airport} → {trip.flight.destination}
            </p>
          </div>
        </article>
      </div>
    </section>
  )
}
