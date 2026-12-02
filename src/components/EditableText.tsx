import { Check, Pencil, X } from 'lucide-react'
import { useState } from 'react'

interface Props {
  value: string
  onSave: (value: string) => void
  multiline?: boolean
  className?: string
  inputClassName?: string
  placeholder?: string
  label?: string
}

export function EditableText({
  value,
  onSave,
  multiline = false,
  className = '',
  inputClassName = '',
  placeholder = '輸入內容…',
  label,
}: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)

  const startEdit = () => {
    setDraft(value)
    setEditing(true)
  }

  const cancel = () => {
    setDraft(value)
    setEditing(false)
  }

  const save = () => {
    onSave(draft.trim())
    setEditing(false)
  }

  if (!editing) {
    return (
      <div className={`group flex items-start gap-2 ${className}`}>
        <div className="min-w-0 flex-1">
          {label ? (
            <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-ink-500">
              {label}
            </p>
          ) : null}
          <p
            className={`whitespace-pre-wrap text-sm leading-relaxed text-ink-100 ${
              !value ? 'italic text-ink-500' : ''
            }`}
          >
            {value || placeholder}
          </p>
        </div>
        <button
          type="button"
          onClick={startEdit}
          className="mt-0.5 rounded-full p-1.5 text-ink-400 opacity-70 transition hover:bg-panel-2 hover:text-white group-hover:opacity-100"
          aria-label="編輯"
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    )
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {label ? (
        <p className="text-[11px] font-medium uppercase tracking-wider text-ink-500">{label}</p>
      ) : null}
      {multiline ? (
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={4}
          className={`w-full rounded-2xl border border-line bg-panel-2 px-3 py-2 text-sm text-white outline-none ring-white/20 focus:ring-2 ${inputClassName}`}
          placeholder={placeholder}
        />
      ) : (
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className={`w-full rounded-2xl border border-line bg-panel-2 px-3 py-2 text-sm text-white outline-none ring-white/20 focus:ring-2 ${inputClassName}`}
          placeholder={placeholder}
        />
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={save}
          className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-black transition hover:bg-ink-100"
        >
          <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
          儲存
        </button>
        <button
          type="button"
          onClick={cancel}
          className="inline-flex items-center gap-1 rounded-full border border-line bg-panel px-3 py-1.5 text-xs font-medium text-ink-300 transition hover:text-white"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
          取消
        </button>
      </div>
    </div>
  )
}
