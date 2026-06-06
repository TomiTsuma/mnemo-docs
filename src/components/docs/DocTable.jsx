export default function DocTable({ headers, rows }) {
  return (
    <div className="overflow-x-auto mb-6 border border-outline-variant rounded">
      <table className="w-full text-left font-body-md">
        <thead>
          <tr className="bg-surface-container-low border-b border-outline-variant">
            {headers.map((header) => (
              <th
                key={header}
                className="px-4 py-3 font-label-caps text-label-caps text-on-surface-variant uppercase"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-outline-variant last:border-0 hover:bg-surface-container-low/50">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 text-on-surface-variant">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
