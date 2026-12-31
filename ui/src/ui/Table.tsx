/** Таблица. На узком экране листается внутри своей рамки. */
export function Table({ label, columns, rows }: { label: string; columns: string[]; rows: string[][] }) {
  return (
    <div className="iso-scroll" tabIndex={0} role="region" aria-label={label}>
      <table className="iso-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([head, ...cells]) => (
            <tr key={head}>
              <th scope="row">{head}</th>
              {cells.map((cell, i) => (
                <td key={i}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
