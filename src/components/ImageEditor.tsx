import { Check, ImagePlus, Images, X } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { isSupabaseConfigured, uploadTripImage } from '../lib/supabase'

interface Props {
  imageUrl: string
  onSave: (url: string) => void
  className?: string
}

export function ImageEditor({ imageUrl, onSave, className = '' }: Props) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(imageUrl)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        setError(null)
      }
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  const openEditor = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    setDraft(imageUrl)
    setError(null)
    setOpen(true)
  }

  const close = (event?: MouseEvent) => {
    event?.preventDefault()
    event?.stopPropagation()
    setOpen(false)
    setError(null)
  }

  const saveUrl = (event?: MouseEvent) => {
    event?.preventDefault()
    event?.stopPropagation()
    const next = draft.trim()
    if (!next) {
      setError('請輸入圖片網址。')
      return
    }
    onSave(next)
    setOpen(false)
  }

  const openAlbum = (event?: MouseEvent) => {
    event?.preventDefault()
    event?.stopPropagation()
    setError(null)
    fileRef.current?.click()
  }

  const onPickFile = async (event: ChangeEvent<HTMLInputElement>) => {
    event.stopPropagation()
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('請選擇圖片檔案。')
      return
    }

    const maxBytes = isSupabaseConfigured ? 5 * 1024 * 1024 : 1.5 * 1024 * 1024
    if (file.size > maxBytes) {
      setError(
        isSupabaseConfigured
          ? '圖片太大（上限約 5MB），請壓縮後再試。'
          : '圖片太大（上限約 1.5MB），請壓縮後再試，或改用圖片網址。',
      )
      return
    }

    try {
      setUploading(true)
      setError(null)

      if (isSupabaseConfigured) {
        const publicUrl = await uploadTripImage(file)
        setDraft(publicUrl)
        onSave(publicUrl)
        setOpen(false)
      } else {
        const result = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result || ''))
          reader.onerror = () => reject(new Error('讀取圖片失敗。'))
          reader.readAsDataURL(file)
        })
        if (!result) {
          setError('無法讀取圖片。')
          return
        }
        setDraft(result)
        onSave(result)
        setOpen(false)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : '上載失敗，請稍後再試。'
      setError(message)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <div className={className} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={openEditor}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-white hover:text-black"
        aria-label="更換圖片"
      >
        <ImagePlus className="h-4 w-4" strokeWidth={1.75} />
      </button>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onPickFile}
      />

      {open
        ? createPortal(
            <div
              className="fixed inset-0 z-[80] flex items-end justify-center bg-black/65 p-4 sm:items-center"
              role="dialog"
              aria-modal="true"
              aria-label="更換圖片"
              onClick={close}
            >
              <div
                className="w-full max-w-md overflow-hidden rounded-[24px] border border-white/10 bg-panel shadow-[0_24px_80px_rgb(0_0_0_/_0.55)]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-ink-500">
                      Change image
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-white">
                      更換圖片
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={close}
                    aria-label="關閉"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-panel-2 text-white"
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>

                <div className="space-y-4 px-5 py-5">
                  <button
                    type="button"
                    onClick={openAlbum}
                    disabled={uploading}
                    className="flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-left text-black transition hover:bg-ink-100 disabled:opacity-60"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/8">
                      <Images className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">
                        {uploading ? '上載中…' : '上載相片'}
                      </span>
                      <span className="mt-0.5 block text-xs text-black/55">
                        {isSupabaseConfigured
                          ? '從相簿選擇，會儲存到雲端'
                          : '從相簿選擇圖片'}
                      </span>
                    </span>
                  </button>

                  <div className="border-t border-white/10 pt-4">
                    <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-ink-500">
                      或貼上圖片網址
                    </p>
                    <input
                      value={draft.startsWith('data:') ? '' : draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="https://…"
                      className="w-full rounded-2xl border border-line bg-panel-2 px-3 py-2.5 text-sm text-white outline-none ring-white/20 focus:ring-2"
                    />
                    {draft.startsWith('data:') ? (
                      <p className="mt-2 text-[11px] text-ink-500">目前使用本機上傳圖片。</p>
                    ) : null}
                    {error ? <p className="mt-2 text-[11px] text-warn">{error}</p> : null}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={saveUrl}
                      disabled={uploading}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-panel-2 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-ink-700 disabled:opacity-60"
                    >
                      <Check className="h-4 w-4" strokeWidth={1.75} />
                      儲存網址
                    </button>
                    <button
                      type="button"
                      onClick={close}
                      className="inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm text-ink-400 transition hover:text-white"
                    >
                      取消
                    </button>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
