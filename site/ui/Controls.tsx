import { useId } from 'react'

export type Control =
  | { type: 'range'; name: string; label: string; min: number; max: number; step?: number }
  | { type: 'select'; name: string; label: string; options: string[] }
  | { type: 'boolean'; name: string; label: string }
  | { type: 'text'; name: string; label: string }

export type Values = Record<string, string | number | boolean>

export function Controls({ controls, values, onChange }: { controls: Control[]; values: Values; onChange: (v: Values) => void }) {
  const id = useId()
  const set = (name: string, v: string | number | boolean) => onChange({ ...values, [name]: v })
  return (
    <fieldset className="controls">
      <legend className="controls__legend">Props</legend>
      {controls.map((c) => {
        const cid = `${id}-${c.name}`
        const v = values[c.name]
        if (c.type === 'boolean') {
          return (
            <label key={c.name} className="control control--check" htmlFor={cid}>
              <input id={cid} type="checkbox" checked={Boolean(v)} onChange={(e) => set(c.name, e.target.checked)} />
              <span>{c.label}</span>
            </label>
          )
        }
        return (
          <div key={c.name} className="control">
            <label htmlFor={cid}>
              {c.label}
              {c.type === 'range' ? <output htmlFor={cid} className="control__out">{String(v)}</output> : null}
            </label>
            {c.type === 'range' ? (
              <input id={cid} type="range" min={c.min} max={c.max} step={c.step ?? 1} value={Number(v)} onChange={(e) => set(c.name, Number(e.target.value))} />
            ) : c.type === 'select' ? (
              <select id={cid} value={String(v)} onChange={(e) => set(c.name, e.target.value)}>
                {c.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input id={cid} type="text" value={String(v)} onChange={(e) => set(c.name, e.target.value)} />
            )}
          </div>
        )
      })}
    </fieldset>
  )
}
