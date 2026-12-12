import { useEffect, useState } from 'react'

export function CopyButton({ text, label = 'Copy code' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'fail'>('idle')
  useEffect(() => {
    if (state === 'idle') return
    const id = setTimeout(() => setState('idle'), 1800)
    return () => clearTimeout(id)
  }, [state])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('done')
    } catch {
      setState('fail')
    }
  }

  return (
    <button type="button" className="copy" onClick={copy} aria-label={label} data-state={state}>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
        {state === 'done' ? (
          <path d="M3 8.5 6.5 12 13 4.5" />
        ) : (
          <>
            <rect x="5" y="5" width="8.5" height="8.5" rx="1.5" />
            <path d="M10.5 3V2.5A1.5 1.5 0 0 0 9 1H3.5A1.5 1.5 0 0 0 2 2.5V8A1.5 1.5 0 0 0 3.5 9.5H4" />
          </>
        )}
      </svg>
      <span className="copy__text">{state === 'done' ? 'Copied' : state === 'fail' ? 'Press Ctrl+C' : 'Copy'}</span>
      <span className="sr-only" role="status">
        {state === 'done' ? 'Copied to clipboard' : state === 'fail' ? 'Could not copy. Select the code and copy it.' : ''}
      </span>
    </button>
  )
}
