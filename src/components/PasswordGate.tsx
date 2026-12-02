import { Lock } from 'lucide-react'
import { useMemo, useState, type FormEvent, type ReactNode } from 'react'

const AUTH_KEY = 'zekau-trip-access-v1'
/** SHA-256 of the access password (not the plaintext). */
const PASSWORD_HASH =
  '5736fba8d0157f8e6ddf07c505c799b4d8301ba0f5b1f22245eeaac48cd0c78e'

async function sha256(value: string) {
  const data = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

interface Props {
  children: ReactNode
  expectedHash: string
}

export function PasswordGate({ children, expectedHash }: Props) {
  const initiallyUnlocked = useMemo(() => {
    try {
      return sessionStorage.getItem(AUTH_KEY) === expectedHash
    } catch {
      return false
    }
  }, [expectedHash])

  const [unlocked, setUnlocked] = useState(initiallyUnlocked)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const hash = await sha256(password.trim())
      if (hash !== expectedHash) {
        setError('密碼不正確，請再試一次。')
        return
      }
      sessionStorage.setItem(AUTH_KEY, hash)
      setUnlocked(true)
    } catch {
      setError('無法驗證密碼，請稍後再試。')
    } finally {
      setSubmitting(false)
    }
  }

  if (unlocked) return <>{children}</>

  return (
    <div className="flex min-h-dvh items-center justify-center bg-void px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-[24px] bg-panel">
        <div className="border-b border-line px-6 py-8">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
            第一屆隻揪大會
          </h1>
          <p className="mt-2 text-sm text-ink-400">希望唔係最後一屆 (finger crossed🤞🏻)</p>
          <p className="mt-3 text-xs tracking-wide text-ink-500">9–12 December 2026</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4 px-6 py-6">
          <div className="flex items-start gap-3 rounded-2xl bg-panel-2 px-3 py-3 text-sm text-ink-300">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" strokeWidth={1.75} />
            <p>呢個行程板設有密碼保護。輸入密碼後，先可以睇完整內容。</p>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-500">
              密碼
            </span>
            <input
              type="password"
              autoFocus
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-line bg-ink-900 px-3 py-2.5 text-sm text-white outline-none ring-white/20 focus:ring-2"
              placeholder="輸入存取密碼"
            />
          </label>
          {error ? <p className="text-sm text-warn">{error}</p> : null}
          <button
            type="submit"
            disabled={submitting || !password.trim()}
            className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-ink-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? '驗證中…' : '進入行程'}
          </button>
        </form>
      </div>
    </div>
  )
}

export const ACCESS_PASSWORD_HASH = PASSWORD_HASH
