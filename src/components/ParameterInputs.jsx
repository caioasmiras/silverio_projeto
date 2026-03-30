const FIELDS = [
  { key: 'tensaoLinha', label: 'Tensão de Linha (V)' },
  { key: 'potenciaAparente', label: 'Potência Aparente (VA)' },
  { key: 'r', label: 'Resistência (Ω)' },
  { key: 'ifFP0', label: 'IF FP 0 (A)' },
  { key: 'FP', label: 'Fator de Potência' },
];

export default function ParameterInputs({ params, setParams }) {
  function handleChange(key, value) {
    setParams((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="parameter-inputs">
      {FIELDS.map(({ key, label }) => (
        <div className="param-row" key={key}>
          <label htmlFor={`param-${key}`}>{label}</label>
          <input
            id={`param-${key}`}
            type="text"
            inputMode="decimal"
            value={params[key]}
            onChange={(e) => handleChange(key, e.target.value)}
          />
        </div>
      ))}
    </div>
  );
}
