import type { TripData, TripUpdater } from '../types/trip'
import { ImageEditor } from './ImageEditor'
import { SectionHeading } from './SectionHeading'
import { StatusBadge } from './StatusBadge'

interface Props {
  trip: TripData
  updateTrip: (updater: TripUpdater) => void
}

export function FoodGuide({ trip, updateTrip }: Props) {
  const updateImage = (id: string, image: string) => {
    updateTrip((prev) => ({
      ...prev,
      foods: prev.foods.map((food) => (food.id === id ? { ...food, image } : food)),
    }))
  }

  return (
    <section id="food" className="mx-auto mt-16 max-w-xl scroll-mt-24 px-5 sm:px-8 lg:max-w-3xl lg:px-10">
      <SectionHeading
        eyebrow="Shima Onsen Food"
        title="四万温泉美食指南"
        description="推薦品嚐清單。商店同營業資訊如未核實，會標示「待確認」。可撳換圖更新卡片圖片。"
      />

      <div className="space-y-5">
        {trip.foods.map((food) => (
          <article key={food.id} className="photo-card">
            <div className="photo-card-media relative aspect-[4/5] sm:aspect-[16/10]">
              <img
                src={food.image}
                alt={food.nameZh}
                className="h-full w-full object-cover transition duration-700 hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/75" />
              <ImageEditor
                imageUrl={food.image}
                onSave={(image) => updateImage(food.id, image)}
                className="absolute right-4 top-4 z-10"
              />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <h3 className="font-display text-xl font-semibold uppercase tracking-[0.04em]">
                  {food.nameZh}
                </h3>
                <p className="mt-1 text-xs text-white/75">
                  {food.nameJa} · {food.nameEn}
                </p>
              </div>
            </div>
            <div className="space-y-3 px-1 py-4">
              <StatusBadge status={food.shopVerified ? 'confirmed' : 'unconfirmed'} />
              <p className="text-sm leading-relaxed text-ink-100">{food.description}</p>
              <p className="text-xs leading-relaxed text-ink-400">{food.tip}</p>
              {food.shopHint ? (
                <p className="rounded-2xl bg-panel px-3 py-2 text-xs text-ink-400">
                  {food.shopHint}
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
