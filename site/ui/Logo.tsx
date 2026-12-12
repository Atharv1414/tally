/** Four strokes and a gate: the tally mark for five. */
export function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg className="logo" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path d="M5 4v16M9.5 4v16M14 4v16M18.5 4v16" />
      <path className="logo__gate" d="M2.5 17 21 7" />
    </svg>
  )
}
