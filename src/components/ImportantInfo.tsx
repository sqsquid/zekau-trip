import { ExternalLink, Phone } from 'lucide-react'
import type { TripData, TripUpdater } from '../types/trip'
import { EditableText } from './EditableText'
import { SectionHeading } from './SectionHeading'
import { StatusBadge, nextStatus } from './StatusBadge'

interface Props {
  trip: TripData
  updateTrip: (updater: TripUpdater) => void
}

export function ImportantInfo({ trip, updateTrip }: Props) {
  return (
    <section
      id="info"
      className="mx-auto mt-16 max-w-xl scroll-mt-24 px-5 sm:px-8 lg:max-w-3xl lg:px-10"
    >
      <SectionHeading
        eyebrow="Important Information"
        title="重要資訊"
        description="住宿、航班、租車、陶藝同緊急聯絡。可編輯欄位會自動儲存。"
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <article className="rounded-[18px] bg-panel p-5">
          <h3 className="font-display text-xl font-semibold text-white">住宿地址</h3>
          <div className="mt-4 space-y-3">
            {trip.accommodations.map((acc) => (
              <div key={acc.id} className="rounded-2xl bg-panel-2 p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-white">{acc.nameZh}</p>
                    <p className="text-xs text-ink-500">
                      {acc.nameJa} · {acc.nameEn}
                    </p>
                  </div>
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
                <p className="text-sm leading-relaxed text-ink-100">{acc.address}</p>
                <p className="mt-2 text-xs text-ink-400">{acc.nights}</p>
                {acc.checkIn ? (
                  <p className="mt-1 text-xs text-ink-400">入住：{acc.checkIn}</p>
                ) : null}
                {acc.checkOut ? (
                  <p className="text-xs text-ink-400">退房：{acc.checkOut}</p>
                ) : null}
                <ul className="mt-2 space-y-1">
                  {acc.notes.map((note) => (
                    <li key={note} className="text-xs text-ink-400">
                      · {note}
                    </li>
                  ))}
                </ul>
                <a
                  href={acc.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-white hover:underline"
                >
                  Google Maps <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[18px] bg-panel p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-semibold text-white">航班資訊</h3>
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
          <div className="space-y-3 rounded-2xl bg-panel-2 p-4 text-sm">
            <p>
              <span className="text-ink-500">日期：</span>
              {trip.flight.date}
            </p>
            <p>
              <span className="text-ink-500">起飛：</span>
              {trip.flight.departureTime}
            </p>
            <p>
              <span className="text-ink-500">機場：</span>
              {trip.flight.airport}（{trip.flight.terminal}）
            </p>
            <p>
              <span className="text-ink-500">目的地：</span>
              {trip.flight.destination}
            </p>
            <p>
              <span className="text-ink-500">Day 1 抵埗：</span>
              {trip.flight.arrivalPerson} {trip.flight.arrivalTime}
            </p>
            {trip.flight.notes.map((note) => (
              <p key={note} className="text-xs text-ink-400">
                · {note}
              </p>
            ))}
          </div>

          <h3 className="mt-6 font-display text-xl font-semibold text-white">陶藝體驗</h3>
          <div className="mt-3 rounded-2xl bg-panel-2 p-4">
            <div className="mb-2 flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-white">{trip.workshop.nameZh}</p>
                <p className="text-xs text-ink-500">
                  {trip.workshop.nameJa} · {trip.workshop.nameEn}
                </p>
              </div>
              <StatusBadge
                status={trip.workshop.status}
                onToggle={() =>
                  updateTrip((prev) => ({
                    ...prev,
                    workshop: {
                      ...prev.workshop,
                      status: nextStatus(prev.workshop.status),
                    },
                  }))
                }
              />
            </div>
            <p className="text-sm text-ink-100">{trip.workshop.time}</p>
            <p className="mt-1 text-sm text-ink-100">{trip.workshop.address}</p>
            <ul className="mt-2 space-y-1">
              {trip.workshop.notes.map((note) => (
                <li key={note} className="text-xs text-ink-400">
                  · {note}
                </li>
              ))}
            </ul>
            <a
              href={trip.workshop.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-white hover:underline"
            >
              Google Maps <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
            </a>
          </div>
        </article>

        <article className="rounded-[18px] bg-panel p-5">
          <h3 className="font-display text-xl font-semibold text-white">租車／交通（可編輯）</h3>
          <div className="mt-4 space-y-3">
            {trip.transport.map((item) => (
              <div key={item.id} className="rounded-2xl bg-panel-2 p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="font-medium text-white">{item.title}</p>
                  <StatusBadge
                    status={item.status}
                    onToggle={() =>
                      updateTrip((prev) => ({
                        ...prev,
                        transport: prev.transport.map((t) =>
                          t.id === item.id
                            ? { ...t, status: nextStatus(t.status) }
                            : t,
                        ),
                      }))
                    }
                  />
                </div>
                {item.editable ? (
                  <EditableText
                    value={item.details}
                    multiline
                    onSave={(details) =>
                      updateTrip((prev) => ({
                        ...prev,
                        transport: prev.transport.map((t) =>
                          t.id === item.id
                            ? {
                                ...t,
                                details,
                                status: details.includes('待確認')
                                  ? 'unconfirmed'
                                  : t.status,
                              }
                            : t,
                        ),
                      }))
                    }
                  />
                ) : (
                  <p className="text-sm text-ink-100">{item.details}</p>
                )}
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[18px] bg-panel p-5 lg:col-span-2">
          <h3 className="font-display text-xl font-semibold text-white">重要時間／開放資訊</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              {
                title: '佳元旅館入住',
                detail: '一般約 15:00–18:00（待確認最新時間）',
              },
              {
                title: '佳元旅館退房',
                detail: '一般約 10:00；行李寄存待確認',
              },
              {
                title: '陶藝體驗',
                detail: '12月11日 11:00｜工房無限大',
              },
              {
                title: '回程抵達機場',
                detail: '建議約 13:55 到成田 T2（起飛 16:55）',
              },
              {
                title: 'L’Atelier Bleu',
                detail: '營業狀況待確認（冬日／平日可能休息）',
              },
              {
                title: '手信店',
                detail: '髙田屋・松葉屋等詳情待現場核實',
              },
            ].map((row) => (
              <li key={row.title} className="rounded-2xl bg-panel-2 px-4 py-3">
                <p className="text-sm font-medium text-white">{row.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-400">{row.detail}</p>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-[18px] bg-panel p-5 lg:col-span-2">
          <h3 className="mb-4 flex items-center gap-2 font-display text-xl font-semibold text-white">
            <Phone className="h-5 w-5 text-ink-400" strokeWidth={1.75} />
            緊急聯絡
          </h3>
          <ul className="space-y-3">
            {trip.emergencyContacts.map((contact) => (
              <li
                key={contact.id}
                className="flex items-start justify-between gap-3 rounded-2xl bg-panel-2 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-white">{contact.label}</p>
                  <EditableText
                    value={contact.value}
                    onSave={(value) =>
                      updateTrip((prev) => ({
                        ...prev,
                        emergencyContacts: prev.emergencyContacts.map((c) =>
                          c.id === contact.id ? { ...c, value } : c,
                        ),
                      }))
                    }
                    className="mt-1"
                  />
                </div>
                <StatusBadge
                  status={contact.status}
                  onToggle={() =>
                    updateTrip((prev) => ({
                      ...prev,
                      emergencyContacts: prev.emergencyContacts.map((c) =>
                        c.id === contact.id
                          ? { ...c, status: nextStatus(c.status) }
                          : c,
                      ),
                    }))
                  }
                />
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  )
}
