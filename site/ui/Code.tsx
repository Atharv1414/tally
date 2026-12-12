import { useMemo } from 'react'
import { highlight, type Lang } from '../lib/highlight'
import { CopyButton } from './CopyButton'

interface CodeProps {
  code: string
  lang?: Lang
  /** File name or caption shown above the code. */
  title?: string
  /** Cap the height and scroll. */
  tall?: boolean
}

export function Code({ code, lang = 'tsx', title, tall }: CodeProps) {
  const tokens = useMemo(() => highlight(code.trimEnd(), lang), [code, lang])
  return (
    <div className={`code${tall ? ' code--tall' : ''}`}>
      <div className="code__bar">
        <span className="code__title">{title ?? lang}</span>
        <CopyButton text={code.trimEnd()} label={title ? `Copy ${title}` : 'Copy code'} />
      </div>
      {/* Scrollable regions need to be focusable for keyboard users. */}
      <pre tabIndex={0} aria-label={title ? `${title} source` : 'Code'}>
        <code>
          {tokens.map((t, i) =>
            t.kind ? (
              <span key={i} className={`tk-${t.kind}`}>
                {t.text}
              </span>
            ) : (
              t.text
            ),
          )}
        </code>
      </pre>
    </div>
  )
}
