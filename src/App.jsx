import { useState, useCallback } from 'react';
import Header from './components/Header';
import MachineSelector from './components/MachineSelector';
import DataGrid from './components/DataGrid';
import ParameterInputs from './components/ParameterInputs';
import ResultsPanel from './components/ResultsPanel';
import GraphPanel from './components/GraphPanel';
import GraphControls from './components/GraphControls';
import { calcular } from './engine/calculator';
import './App.css';

const ROWS = 40;

function createEmptyGrid() {
  return Array.from({ length: ROWS }, () => ['0', '0', '0', '0']);
}

const defaultParams = {
  tensaoLinha: '',
  potenciaAparente: '',
  r: '0',
  ifFP0: '',
  FP: '0.8',
};

export default function App() {
  const [gridData, setGridData] = useState(createEmptyGrid);
  const [params, setParams] = useState(defaultParams);
  const [results, setResults] = useState(null);
  const [graphLevel, setGraphLevel] = useState(0);
  const [error, setError] = useState(null);

  const handleSelectMachine = useCallback((machine) => {
    const newGrid = createEmptyGrid();
    const maxLen = Math.max(
      machine.valoresIf.length,
      machine.valoresVentreferro.length,
      machine.valoresVsaturado.length,
      machine.valoresIcc.length
    );

    for (let i = 0; i < Math.min(maxLen, ROWS); i++) {
      newGrid[i][0] = String(machine.valoresIf[i] ?? 0);
      newGrid[i][1] = String(machine.valoresVentreferro[i] ?? 0);
      newGrid[i][2] = String(machine.valoresVsaturado[i] ?? 0);
      newGrid[i][3] = String(machine.valoresIcc[i] ?? 0);
    }

    setGridData(newGrid);
    setParams({
      tensaoLinha: String(machine.params.tensaoLinha),
      potenciaAparente: String(machine.params.potenciaAparente),
      r: String(machine.params.r),
      ifFP0: String(machine.params.ifFP0),
      FP: String(machine.params.FP),
    });
    setResults(null);
    setGraphLevel(0);
    setError(null);
  }, []);

  const handleCalcular = useCallback(() => {
    try {
      setError(null);

      const tensaoLinha = parseFloat(params.tensaoLinha);
      const potenciaAparente = parseFloat(params.potenciaAparente);
      const r = parseFloat(params.r) || 0;
      const ifFP0 = parseFloat(params.ifFP0);
      const FP = parseFloat(params.FP);

      if (!tensaoLinha || !potenciaAparente || !ifFP0 || !FP) {
        setError('Preencha todos os parametros obrigatorios.');
        return;
      }

      // Coleta dados da grid (mesmo metodo do Python: filtra zeros, insere 0 no inicio)
      const collectColumn = (col) => {
        const values = [];
        for (let i = 0; i < ROWS; i++) {
          const v = parseFloat(gridData[i][col]) || 0;
          values.push(v);
        }
        let filtered = values.filter((v) => v !== 0);
        filtered.unshift(0);
        return filtered;
      };

      const valoresIf = collectColumn(0);
      const valoresVentreferro = collectColumn(1);
      const valoresVsaturado = collectColumn(2);
      const valoresIcc = collectColumn(3);

      if (valoresIf.length < 3 || valoresVsaturado.length < 3) {
        setError('Insira pelo menos 3 valores para If e Vs.');
        return;
      }

      const result = calcular({
        valoresIf,
        valoresVentreferro,
        valoresVsaturado,
        valoresIcc,
        tensaoLinha,
        potenciaAparente,
        r,
        ifFP0,
        FP,
      });

      setResults(result);
      setGraphLevel(0);
    } catch (err) {
      console.error(err);
      setError(`Erro no calculo: ${err.message}`);
    }
  }, [gridData, params]);

  return (
    <div className="app">
      <Header />

      <div className="top-section">
        <div className="left-panel">
          <MachineSelector onSelect={handleSelectMachine} />
          <DataGrid gridData={gridData} setGridData={setGridData} />
        </div>

        <div className="right-panel">
          <ParameterInputs params={params} setParams={setParams} />
          <button className="calc-button" onClick={handleCalcular}>
            Calcular
          </button>
          {error && <div className="error-msg">{error}</div>}
          <ResultsPanel results={results} />
        </div>
      </div>

      <div className="bottom-section">
        <GraphControls
          graphLevel={graphLevel}
          setGraphLevel={setGraphLevel}
          hasResults={!!results}
        />
        <GraphPanel results={results} graphLevel={graphLevel} />
      </div>

      <footer className="footer">
        Desenvolvido por Caio Moreno — Maquinas Eletricas UNISANTA — 2019/2026
      </footer>
    </div>
  );
}
