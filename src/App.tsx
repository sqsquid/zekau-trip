import { DayCard } from './components/DayCard'
import { FoodGuide } from './components/FoodGuide'
import { Header } from './components/Header'
import { ImportantInfo } from './components/ImportantInfo'
import { InteractiveMap } from './components/InteractiveMap'
import { MobileNav } from './components/MobileNav'
import { ACCESS_PASSWORD_HASH, PasswordGate } from './components/PasswordGate'
import { SectionHeading } from './components/SectionHeading'
import { SouvenirChecklist } from './components/SouvenirChecklist'
import { TripOverview } from './components/TripOverview'
import { useTripData } from './hooks/useTripData'

function TripApp() {
  const { data, loading, error, saving, updateTrip } = useTripData()

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-void px-4">
        <div className="rounded-[24px] bg-panel px-6 py-8 text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-pulse rounded-full bg-panel-2" />
          <p className="font-display text-lg text-white">載入行程中…</p>
          <p className="mt-1 text-sm text-ink-400">第一屆隻秋大會</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-void px-4">
        <div className="max-w-md rounded-[24px] bg-panel px-6 py-8 text-center">
          <p className="font-display text-xl text-white">載入失敗</p>
          <p className="mt-2 text-sm text-ink-400">{error ?? '未知錯誤'}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-full bg-white px-4 py-2 text-sm font-medium text-black"
          >
            重新整理
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-void pb-28 md:pb-16">
      <Header trip={data} saving={saving} />
      <TripOverview trip={data} updateTrip={updateTrip} />

      <section
        id="itinerary"
        className="mx-auto mt-16 max-w-xl scroll-mt-24 px-5 sm:px-8 lg:max-w-3xl lg:px-10"
      >
        <SectionHeading
          eyebrow="Detailed Itinerary"
          title="詳細行程"
          description="展開每日卡片，可編輯活動、新增刪除、調換次序，同埋標示確認狀態。"
        />
        <div className="space-y-5">
          {data.days.map((day, index) => (
            <DayCard
              key={day.id}
              day={day}
              updateTrip={updateTrip}
              defaultOpen={index === 0}
            />
          ))}
        </div>
      </section>

      <InteractiveMap trip={data} updateTrip={updateTrip} />
      <FoodGuide trip={data} updateTrip={updateTrip} />
      <SouvenirChecklist trip={data} updateTrip={updateTrip} />
      <ImportantInfo trip={data} updateTrip={updateTrip} />

      <footer className="mt-16 border-t border-line py-10 text-center">
        <p className="font-display text-lg text-white">{data.title}</p>
        <p className="mt-1 text-sm text-ink-400">{data.dateRange}</p>
        <p className="mt-3 text-xs text-ink-500">
          資料以本機儲存 · 未核實項目已標示「待確認」
        </p>
      </footer>

      <MobileNav />
    </div>
  )
}

export default function App() {
  return (
    <PasswordGate expectedHash={ACCESS_PASSWORD_HASH}>
      <TripApp />
    </PasswordGate>
  )
}
