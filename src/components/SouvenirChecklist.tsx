import { Check } from 'lucide-react'
import type { TripData, TripUpdater } from '../types/trip'
import { ImageEditor } from './ImageEditor'
import { SectionHeading } from './SectionHeading'
import { StatusBadge } from './StatusBadge'

interface Props {
  trip: TripData
  updateTrip: (updater: TripUpdater) => void
}

export function SouvenirChecklist({ trip, updateTrip }: Props) {
  const toggle = (id: string) => {
    updateTrip((prev) => ({
      ...prev,
      souvenirsBought: {
        ...prev.souvenirsBought,
        [id]: !prev.souvenirsBought[id],
      },
    }))
  }

  const updateImage = (id: string, image: string) => {
    updateTrip((prev) => ({
      ...prev,
      souvenirs: prev.souvenirs.map((item) =>
        item.id === id ? { ...item, image } : item,
      ),
    }))
  }

  const boughtCount = trip.souvenirs.filter((s) => trip.souvenirsBought[s.id]).length

  return (
    <section
      id="souvenirs"
      className="mx-auto mt-16 max-w-xl scroll-mt-24 px-5 sm:px-8 lg:max-w-3xl lg:px-10"
    >
      <SectionHeading
        eyebrow="Souvenir Checklist"
        title="四万温泉手信清單"
        description={`勾選已購買項目，狀態會自動儲存。進度：${boughtCount}/${trip.souvenirs.length}。可撳換圖更新圖片。`}
      />

      <div className="mb-5 rounded-2xl bg-warn-bg px-4 py-3 text-sm text-warn">
        商店位置、營業時間同貨品供應請現場核實。髙田屋菓子舗、松葉屋等資料標示為待確認，未有可靠座標前唔會亂標地圖。
      </div>

      <div className="space-y-5">
        {trip.souvenirs.map((item) => {
          const bought = Boolean(trip.souvenirsBought[item.id])
          return (
            <div
              key={item.id}
              className={`photo-card transition ${bought ? 'ring-1 ring-white/25' : ''}`}
            >
              <div className="photo-card-media relative aspect-[16/11]">
                <img
                  src={item.image}
                  alt={item.nameZh}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute left-4 top-4 z-10">
                  <StatusBadge status={item.verified ? 'confirmed' : 'unconfirmed'} />
                </div>
                <ImageEditor
                  imageUrl={item.image}
                  onSave={(image) => updateImage(item.id, image)}
                  className="absolute right-4 top-4 z-10"
                />
              </div>
              <label className="flex cursor-pointer flex-col gap-2 px-1 py-4">
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      bought
                        ? 'border-white bg-white text-black'
                        : 'border-line bg-panel'
                    }`}
                  >
                    {bought ? <Check className="h-3.5 w-3.5" strokeWidth={2} /> : null}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold uppercase tracking-[0.03em] text-white">
                      {item.nameZh}
                    </h3>
                    <p className="text-xs text-ink-400">{item.nameJa}</p>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-ink-300">{item.description}</p>
                <p className="mt-auto text-xs text-ink-500">
                  候補店：{item.shopHints.join('、')}
                </p>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={bought}
                  onChange={() => toggle(item.id)}
                />
              </label>
            </div>
          )
        })}
      </div>
    </section>
  )
}
