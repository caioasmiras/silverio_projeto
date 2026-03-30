export default function GraphControls({ graphLevel, setGraphLevel, hasResults }) {
  const buttons = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <div className="graph-controls">
      {buttons.map((level) => (
        <button
          key={level}
          className={`graph-btn ${graphLevel === level ? 'active' : ''}`}
          onClick={() => setGraphLevel(level)}
          disabled={!hasResults}
        >
          Plotar Gráfico {level}
        </button>
      ))}
    </div>
  );
}
