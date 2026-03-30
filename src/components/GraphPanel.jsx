import { useMemo } from 'react';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
} from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { Scatter } from 'react-chartjs-2';
import { buildGraphData } from '../engine/graphData';

ChartJS.register(
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
  annotationPlugin
);

export default function GraphPanel({ results, graphLevel }) {
  const graphConfig = useMemo(
    () => buildGraphData(results, graphLevel),
    [results, graphLevel]
  );

  if (!graphConfig) {
    return (
      <div className="graph-panel graph-empty">
        <p>Selecione uma máquina ou insira dados, calcule, e clique em "Plotar Gráfico".</p>
      </div>
    );
  }

  return (
    <div className="graph-panel">
      <div className="chart-wrapper">
        <Scatter data={graphConfig.data} options={graphConfig.options} />
      </div>
    </div>
  );
}
