import { useCallback } from 'react';

const COLUMNS = ['If', 'Vns', 'Vs', 'Icc'];
const ROWS = 40;

export default function DataGrid({ gridData, setGridData }) {
  const handleChange = useCallback(
    (row, col, value) => {
      setGridData((prev) => {
        const next = prev.map((r) => [...r]);
        next[row][col] = value;
        return next;
      });
    },
    [setGridData]
  );

  const handlePaste = useCallback(
    (e, startRow, startCol) => {
      const text = e.clipboardData.getData('text/plain');
      if (!text) return;

      const lines = text.split('\n').filter((l) => l.trim() !== '');
      if (lines.length <= 1 && !text.includes('\t')) return; // single cell paste

      e.preventDefault();
      setGridData((prev) => {
        const next = prev.map((r) => [...r]);
        lines.forEach((line, ri) => {
          const cells = line.split('\t');
          cells.forEach((cell, ci) => {
            const r = startRow + ri;
            const c = startCol + ci;
            if (r < ROWS && c < 4) {
              const val = cell.trim().replace(',', '.');
              next[r][c] = val === '' ? '0' : val;
            }
          });
        });
        return next;
      });
    },
    [setGridData]
  );

  return (
    <div className="data-grid-container">
      <table className="data-grid">
        <thead>
          <tr>
            <th>#</th>
            {COLUMNS.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: ROWS }, (_, row) => (
            <tr key={row}>
              <td className="row-num">{row + 1}</td>
              {COLUMNS.map((_, col) => (
                <td key={col}>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={gridData[row][col]}
                    onChange={(e) => handleChange(row, col, e.target.value)}
                    onPaste={(e) => handlePaste(e, row, col)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
