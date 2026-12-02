import {
  DndContext,
  PointerSensor,
  TouchSensor,
  closestCenter,
  type DragEndEvent,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import type {
  Activity,
  DayPlan,
  TimeOfDay,
  TripData,
  TripUpdater,
} from '../types/trip'
import { EditableText } from './EditableText'
import { StatusBadge, nextStatus } from './StatusBadge'

interface Props {
  day: DayPlan
  updateTrip: (updater: TripUpdater) => void
  defaultOpen?: boolean
}

const TIME_ORDER: TimeOfDay[] = ['morning', 'noon', 'afternoon', 'evening']

function createId() {
  return `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

interface SortableActivityProps {
  activity: Activity
  timeOfDay: TimeOfDay
  onUpdate: (patch: Partial<Activity>) => void
  onDelete: () => void
}

function SortableActivityCard({
  activity,
  onUpdate,
  onDelete,
}: SortableActivityProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: activity.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`rounded-2xl bg-panel-2 p-3 touch-manipulation ${
        isDragging ? 'z-20 scale-[1.01] bg-ink-700 shadow-[0_12px_28px_rgb(0_0_0_/_0.35)]' : ''
      }`}
    >
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="inline-flex cursor-grab items-center gap-1 rounded-full border border-line bg-panel px-2 py-1.5 text-ink-300 active:cursor-grabbing touch-none"
          aria-label="拖曳排序"
          title="按住拖曳排序"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" strokeWidth={1.75} />
          <span className="text-[11px] font-medium">拖曳</span>
        </button>
        <StatusBadge
          status={activity.status}
          onToggle={() => onUpdate({ status: nextStatus(activity.status) })}
        />
        <button
          type="button"
          onClick={onDelete}
          className="ml-auto rounded-full p-1.5 text-ink-500 transition hover:bg-panel hover:text-red-400"
          aria-label="刪除活動"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>

      <EditableText
        value={activity.title}
        onSave={(title) => onUpdate({ title })}
        className="mb-2 font-medium"
        inputClassName="font-medium"
      />
      {activity.timeHint ? (
        <p className="mb-2 text-xs text-ink-400">時間：{activity.timeHint}</p>
      ) : null}
      <EditableText
        label="說明"
        value={activity.description}
        multiline
        onSave={(description) => onUpdate({ description })}
        className="mb-2"
      />
      <EditableText
        label="備註"
        value={activity.notes}
        multiline
        onSave={(notes) => onUpdate({ notes })}
        placeholder="可選備註…"
      />
    </li>
  )
}

export function DayCard({ day, updateTrip, defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 8 },
    }),
  )

  const updateDay = (mutator: (d: DayPlan) => DayPlan) => {
    updateTrip((prev: TripData) => ({
      ...prev,
      days: prev.days.map((d) => (d.id === day.id ? mutator(d) : d)),
    }))
  }

  const updateActivity = (
    timeOfDay: TimeOfDay,
    activityId: string,
    patch: Partial<Activity>,
  ) => {
    updateDay((d) => ({
      ...d,
      sections: d.sections.map((section) =>
        section.timeOfDay !== timeOfDay
          ? section
          : {
              ...section,
              activities: section.activities.map((a) =>
                a.id === activityId ? { ...a, ...patch } : a,
              ),
            },
      ),
    }))
  }

  const addActivity = (timeOfDay: TimeOfDay) => {
    const activity: Activity = {
      id: createId(),
      title: '新活動',
      description: '',
      notes: '',
      status: 'unconfirmed',
    }
    updateDay((d) => ({
      ...d,
      sections: d.sections.map((section) =>
        section.timeOfDay !== timeOfDay
          ? section
          : { ...section, activities: [...section.activities, activity] },
      ),
    }))
  }

  const deleteActivity = (timeOfDay: TimeOfDay, activityId: string) => {
    updateDay((d) => ({
      ...d,
      sections: d.sections.map((section) =>
        section.timeOfDay !== timeOfDay
          ? section
          : {
              ...section,
              activities: section.activities.filter((a) => a.id !== activityId),
            },
      ),
    }))
  }

  const reorderActivities = (
    timeOfDay: TimeOfDay,
    activeId: string,
    overId: string,
  ) => {
    updateDay((d) => ({
      ...d,
      sections: d.sections.map((section) => {
        if (section.timeOfDay !== timeOfDay) return section
        const oldIndex = section.activities.findIndex((a) => a.id === activeId)
        const newIndex = section.activities.findIndex((a) => a.id === overId)
        if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return section
        return {
          ...section,
          activities: arrayMove(section.activities, oldIndex, newIndex),
        }
      }),
    }))
  }

  const sortedSections = [...day.sections].sort(
    (a, b) => TIME_ORDER.indexOf(a.timeOfDay) - TIME_ORDER.indexOf(b.timeOfDay),
  )

  return (
    <article
      id={`day-${day.id}`}
      className="scroll-mt-24 w-full max-w-full overflow-hidden rounded-[18px] bg-panel"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="group flex w-full flex-col text-left"
      >
        <div className="photo-card-media relative aspect-[16/10] sm:aspect-[21/9]">
          <img src={day.coverImage} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-black/75" />

          <div className="absolute left-5 right-5 top-5 sm:left-6 sm:top-6">
            <h3 className="font-display text-xl font-semibold uppercase tracking-[0.04em] text-white sm:text-2xl">
              Day {day.id} · {day.locationSummary}
            </h3>
            <p className="mt-2 text-sm text-white/75">
              {day.date.replaceAll('-', '/')} · {day.weekday}
            </p>
          </div>

          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 sm:bottom-6 sm:left-6 sm:right-6">
            <div className="min-w-0 pr-2">
              <p className="text-sm text-white/85">{day.subtitle}</p>
              <p className="mt-1 text-xs text-white/60">{day.route}</p>
            </div>
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md"
              aria-hidden
            >
              {open ? (
                <ChevronUp className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
              )}
            </span>
          </div>
        </div>
      </button>

      {open ? (
        <div className="border-t border-line px-4 pb-5 pt-4 sm:px-5">
          <div className="mb-5 rounded-2xl bg-panel-2 p-3">
            <EditableText
              label="當日備註"
              value={day.notes}
              multiline
              onSave={(notes) => updateDay((d) => ({ ...d, notes }))}
              placeholder="加入當日注意事項…"
            />
          </div>

          <div className="space-y-5">
            {sortedSections.map((section) => {
              const onDragEnd = (event: DragEndEvent) => {
                const { active, over } = event
                if (!over || active.id === over.id) return
                reorderActivities(
                  section.timeOfDay,
                  String(active.id),
                  String(over.id),
                )
              }

              return (
                <div key={section.timeOfDay}>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h4 className="font-display text-lg font-semibold text-white">
                      {section.label}
                    </h4>
                    <button
                      type="button"
                      onClick={() => addActivity(section.timeOfDay)}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-panel-2 px-2.5 py-1.5 text-xs font-medium text-ink-100 transition hover:bg-ink-700"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                      新增活動
                    </button>
                  </div>

                  {section.activities.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-line px-3 py-6 text-center text-sm text-ink-500">
                      尚未有活動，撳上面「新增活動」開始。
                    </div>
                  ) : (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={onDragEnd}
                    >
                      <SortableContext
                        items={section.activities.map((a) => a.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <ul className="space-y-3">
                          {section.activities.map((activity) => (
                            <SortableActivityCard
                              key={activity.id}
                              activity={activity}
                              timeOfDay={section.timeOfDay}
                              onUpdate={(patch) =>
                                updateActivity(
                                  section.timeOfDay,
                                  activity.id,
                                  patch,
                                )
                              }
                              onDelete={() =>
                                deleteActivity(section.timeOfDay, activity.id)
                              }
                            />
                          ))}
                        </ul>
                      </SortableContext>
                    </DndContext>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ) : null}
    </article>
  )
}
