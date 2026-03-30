import { machines } from '../data/machines';

export default function MachineSelector({ onSelect }) {
  function handleChange(e) {
    const id = parseInt(e.target.value, 10);
    if (id === 0) return;
    const machine = machines.find((m) => m.id === id);
    if (machine) onSelect(machine);
  }

  return (
    <div className="machine-selector">
      <label htmlFor="machine-select">Máquina de Teste:</label>
      <select id="machine-select" onChange={handleChange} defaultValue={0}>
        <option value={0}>— Selecionar máquina —</option>
        {machines.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
    </div>
  );
}
