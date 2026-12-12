import type { PropRow } from '../lib/props'

export function PropsTable({ rows, caption }: { rows: PropRow[]; caption: string }) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={caption}>
      <table className="props">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">Type</th>
            <th scope="col">Default</th>
            <th scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <th scope="row">
                <code>{r.name}</code>
                {r.required ? <span className="props__req">required</span> : null}
              </th>
              <td><code className="props__type">{r.type}</code></td>
              <td>{r.defaultValue ? <code>{r.defaultValue}</code> : <span aria-label="none">-</span>}</td>
              <td>{r.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
