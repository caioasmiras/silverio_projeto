/**
 * Gera datasets e annotations do Chart.js para cada nível de gráfico (1-9)
 */
export function buildGraphData(results, level) {
  if (!results) return null;

  const {
    valoresIf, valoresVsaturado, valoresIcc,
    constanteRetaVns, constanteRetaIcc, constanteRetaHx,
    tensaoFase, OC, OD, retaOC, VR, IfVR, VRFPV,
    ponto1, ponto2, VCorrecao, ifCorrecao,
    ifnsRegulacao, iffp0Regulacao, ifFP0,
    correnteNominal, resultadoIcc,
  } = results;

  const maxIf = valoresIf[valoresIf.length - 1];
  const maxVs = valoresVsaturado[valoresVsaturado.length - 1];
  const extendedMaxX = maxIf + maxIf * 0.4;
  const extendedMaxY = maxVs + maxVs * 0.4;

  const datasets = [];
  const annotations = {};

  // === NÍVEL 1: Curvas base ===
  // Vs (curva de saturação)
  datasets.push({
    label: 'Vs',
    data: valoresIf.map((x, i) => ({ x, y: valoresVsaturado[i] })),
    borderColor: '#000000',
    backgroundColor: '#000000',
    showLine: true,
    pointRadius: 2,
    borderWidth: 2,
    order: 1,
  });

  // Vns (reta não saturada)
  datasets.push({
    label: 'Vns',
    data: constanteRetaVns,
    borderColor: '#0000FF',
    backgroundColor: '#0000FF',
    showLine: true,
    pointRadius: 0,
    borderWidth: 2,
    order: 2,
  });

  // Icc (reta de curto-circuito)
  datasets.push({
    label: 'Icc',
    data: constanteRetaIcc,
    borderColor: '#FF0000',
    backgroundColor: '#FF0000',
    showLine: true,
    pointRadius: 0,
    borderWidth: 2,
    order: 3,
  });

  // Vfase (linha horizontal)
  annotations.vfaseLine = {
    type: 'line',
    yMin: tensaoFase,
    yMax: tensaoFase,
    borderColor: '#DAA520',
    borderWidth: 2,
    label: {
      display: true,
      content: 'Vfase',
      position: 'end',
      backgroundColor: 'rgba(218,165,32,0.8)',
      font: { size: 11 },
    },
  };

  if (level <= 1) {
    return buildResult(datasets, annotations, extendedMaxX, extendedMaxY);
  }

  // === NÍVEL 2: OC e OD (Potier) ===
  // Ponto OC na reta ICC
  datasets.push({
    label: 'OC',
    data: [{ x: OC, y: retaOC }],
    borderColor: '#FF00FF',
    backgroundColor: '#FF00FF',
    pointRadius: 6,
    pointStyle: 'circle',
    showLine: false,
    order: 0,
  });

  // Linha horizontal de OC a ifFP0
  datasets.push({
    label: 'OD',
    data: [
      { x: OC, y: tensaoFase },
      { x: ifFP0, y: tensaoFase },
    ],
    borderColor: '#FF00FF',
    backgroundColor: '#FF00FF',
    showLine: true,
    pointRadius: 4,
    borderWidth: 1,
    borderDash: [5, 5],
    order: 0,
  });

  // Linha vertical ifFP0
  annotations.ifFP0Line = {
    type: 'line',
    xMin: ifFP0,
    xMax: ifFP0,
    borderColor: 'rgba(255,0,0,0.5)',
    borderWidth: 1,
    borderDash: [4, 4],
  };

  if (level <= 2) {
    return buildResult(datasets, annotations, extendedMaxX, extendedMaxY);
  }

  // === NÍVEL 3: H(x) ===
  datasets.push({
    label: 'H(x)',
    data: constanteRetaHx,
    borderColor: '#008000',
    backgroundColor: '#008000',
    showLine: true,
    pointRadius: 0,
    borderWidth: 2,
    order: 2,
  });

  if (level <= 3 || level === 4) {
    return buildResult(datasets, annotations, extendedMaxX, extendedMaxY);
  }

  // === NÍVEL 5: XL e Vcorrigido ===
  // Linha horizontal Vcorrigido (VR)
  annotations.vrLine = {
    type: 'line',
    yMin: VR,
    yMax: VR,
    borderColor: '#FF00FF',
    borderWidth: 1,
    borderDash: [3, 3],
    label: {
      display: true,
      content: 'Vcorrigido',
      position: 'start',
      backgroundColor: 'rgba(255,0,255,0.7)',
      font: { size: 10 },
    },
  };

  // Ponto XL
  datasets.push({
    label: 'XL',
    data: [{ x: IfVR, y: VR }],
    borderColor: '#FF00FF',
    backgroundColor: '#FF00FF',
    pointRadius: 6,
    pointStyle: 'triangle',
    showLine: false,
    order: 0,
  });

  if (level <= 5) {
    return buildResult(datasets, annotations, extendedMaxX, extendedMaxY);
  }

  // === NÍVEL 6: DeltaIf ===
  datasets.push({
    label: 'DeltaIf',
    data: [
      { x: ponto1, y: VRFPV },
      { x: ponto2, y: VRFPV },
    ],
    borderColor: '#FF00FF',
    backgroundColor: '#FF00FF',
    showLine: true,
    pointRadius: 5,
    pointStyle: 'cross',
    borderWidth: 2,
    order: 0,
  });

  // Linha horizontal VRFPV
  annotations.vrfpvLine = {
    type: 'line',
    yMin: VRFPV,
    yMax: VRFPV,
    borderColor: 'rgba(255,0,255,0.3)',
    borderWidth: 1,
    borderDash: [2, 2],
  };

  if (level <= 6) {
    return buildResult(datasets, annotations, extendedMaxX, extendedMaxY);
  }

  // === NÍVEL 7: Regulação ===
  const ifnsVal = valoresIf[ifnsRegulacao];
  const ifnsCorr = ifnsVal + (ponto2 - ponto1);

  datasets.push({
    label: 'Regulacao',
    data: [
      { x: ifnsVal, y: 0 },
      { x: ifnsCorr, y: 0 },
    ],
    borderColor: '#FF00FF',
    backgroundColor: '#FF00FF',
    showLine: true,
    pointRadius: 5,
    pointStyle: 'cross',
    borderWidth: 2,
    order: 0,
  });

  // Linhas verticais ifns e iffp0
  annotations.ifnsLine = {
    type: 'line',
    xMin: ifnsVal,
    xMax: ifnsVal,
    yMin: 0,
    yMax: valoresVsaturado[ifnsRegulacao],
    borderColor: 'rgba(255,0,0,0.6)',
    borderWidth: 1,
    borderDash: [4, 4],
  };

  annotations.iffp0Line = {
    type: 'line',
    xMin: valoresIf[iffp0Regulacao],
    xMax: valoresIf[iffp0Regulacao],
    yMin: 0,
    yMax: valoresVsaturado[iffp0Regulacao],
    borderColor: 'rgba(255,0,0,0.6)',
    borderWidth: 1,
    borderDash: [4, 4],
  };

  // Pontos nos marcadores
  datasets.push({
    label: 'Pontos Regulação',
    data: [
      { x: valoresIf[ifnsRegulacao], y: valoresVsaturado[ifnsRegulacao] },
      { x: valoresIf[iffp0Regulacao], y: valoresVsaturado[iffp0Regulacao] },
    ],
    borderColor: '#FF0000',
    backgroundColor: '#FF0000',
    pointRadius: 6,
    pointStyle: 'circle',
    showLine: false,
    order: 0,
  });

  if (level <= 7) {
    return buildResult(datasets, annotations, extendedMaxX, extendedMaxY);
  }

  // === NÍVEL 8 e 9: VCorrecao ===
  // Ponto VCorrecao
  datasets.push({
    label: 'VCorrecao',
    data: [{ x: ifCorrecao, y: VCorrecao }],
    borderColor: '#0000FF',
    backgroundColor: '#0000FF',
    pointRadius: 7,
    pointStyle: 'circle',
    showLine: false,
    order: 0,
  });

  // Linha vertical VCorrecao
  annotations.vcorrecaoLine = {
    type: 'line',
    xMin: ifCorrecao,
    xMax: ifCorrecao,
    yMin: 0,
    yMax: VCorrecao,
    borderColor: 'rgba(0,0,255,0.6)',
    borderWidth: 1,
    borderDash: [4, 4],
  };

  return buildResult(datasets, annotations, extendedMaxX, extendedMaxY);
}

function buildResult(datasets, annotations, maxX, maxY) {
  return {
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          type: 'linear',
          min: 0,
          max: maxX,
          title: { display: true, text: 'Corrente de Excitação (If)', font: { size: 14 } },
        },
        y: {
          type: 'linear',
          min: 0,
          max: maxY,
          title: { display: true, text: 'Tensão (V) / Corrente (A)', font: { size: 14 } },
        },
      },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            filter: (item) => item.text !== 'Pontos Regulação',
            usePointStyle: true,
            pointStyle: 'line',
          },
        },
        title: {
          display: true,
          text: 'Curvas da Máquina',
          font: { size: 18 },
        },
        annotation: {
          annotations,
        },
      },
      interaction: {
        mode: 'nearest',
        intersect: false,
      },
    },
  };
}
