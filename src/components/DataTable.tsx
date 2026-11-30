interface Props {
  columns: string[]
  rows: string[][]
  /** Column index rendered bold. */
  boldColumn?: number
  /** Column index kept on one line. */
  nowrapColumn?: number
}

/** Plain table that stacks into label/value pairs on phones (.stack). */
export function DataTable({ columns, rows, boldColumn = 0, nowrapColumn }: Props) {
  return (
    <div className="scroll">
      <table className="stack">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td
                  key={j}
                  data-l={columns[j]}
                  style={{
                    fontWeight: j === boldColumn ? 700 : undefined,
                    whiteSpace: j === nowrapColumn ? 'nowrap' : undefined,
                  }}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
