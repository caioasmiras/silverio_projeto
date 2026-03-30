export default function ResultsPanel({ results }) {
  if (!results) {
    return (
      <div className="results-panel results-empty">
        <p>Preencha os dados e clique em "Calcular" para ver os resultados.</p>
      </div>
    );
  }

  const fmt = (v) => {
    if (v == null || isNaN(v)) return '—';
    return Number(v).toFixed(2);
  };

  const efnsStr = `${fmt(results.efnsPolar[0])} ∠ ${fmt(results.efnsPolar[1])}°`;

  return (
    <div className="results-panel">
      <h3>Resultados</h3>
      <div className="results-grid">
        <ResultRow label="Xsns" value={fmt(results.xsns)} labelPu="Xsns(pu)" valuePu={fmt(results.xsnsPu)} />
        <ResultRow label="Efns" value={efnsStr} labelPu="Efns(pu)" valuePu={fmt(results.efnsPu)} />
        <ResultRow label="Ifns" value={fmt(results.ifns)} labelPu="Ifns(pu)" valuePu="—" />
        <ResultRow label="XL" value={fmt(results.XL)} labelPu="XL(pu)" valuePu={fmt(results.XLpu)} />
      </div>
    </div>
  );
}

function ResultRow({ label, value, labelPu, valuePu }) {
  return (
    <div className="result-row">
      <span className="result-label">{label}:</span>
      <span className="result-value">{value}</span>
      <span className="result-label">{labelPu}:</span>
      <span className="result-value">{valuePu}</span>
    </div>
  );
}
