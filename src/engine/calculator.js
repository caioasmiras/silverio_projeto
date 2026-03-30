import { P2R, R2P, complexAdd, complexMulImag, complexMulScalar } from './complex';
import { invert2x2, invert3x3, pinvert3x3, matVecMul, dotVec } from './linalg';

/**
 * Motor de cálculo do gerador síncrono — 13 etapas
 * Tradução fiel do código Python (graf8.py / silveriov1.4.py)
 */
export function calcular(input) {
  const {
    valoresIf,
    valoresVentreferro,
    valoresVsaturado,
    valoresIcc,
    tensaoLinha,
    potenciaAparente,
    r,
    ifFP0,
    FP,
  } = input;

  // ========== ETAPA 1 e 2 — Dados de Entrada ==========
  const tensaoFase = tensaoLinha / Math.sqrt(3);
  const correnteNominal = potenciaAparente / (Math.sqrt(3) * tensaoLinha);
  const phi = -((Math.acos(FP) * 180) / Math.PI); // em graus, negativo
  const Zb = tensaoFase / correnteNominal;

  // ========== Validação K ==========
  const valoresK = valoresVsaturado.map((v, i) =>
    valoresIf[i] !== 0 ? v / valoresIf[i] : 0
  );

  const Km = (valoresK[1] + valoresK[2]) / 2;
  let valoresK1 = [0, valoresK[1]];

  // Replica comportamento Python: reinicializa valoresK1 a cada match
  // Resultado: valoresK1 sempre tem length 3
  if (Km * 0.99 <= valoresK[1] && valoresK[1] <= Km * 1.01) {
    for (let i = 0; i < valoresK.length; i++) {
      if (i >= 0) {
        const valorReal = Km !== 0 ? (valoresK[i] * 100) / Km : 0;
        if (valorReal >= 99 && valorReal <= 101) {
          valoresK1 = [0, valoresK[1]];
          valoresK1.push(valoresK[i]);
        }
      }
    }
  }

  const linearCount = valoresK1.length;

  // ========== ETAPA 3 — Cálculo Reta ICC ==========
  const ifSlice3 = valoresIf.slice(0, linearCount);
  const iccSlice3 = valoresIcc.slice(0, Math.min(linearCount, valoresIcc.length));

  const somaIfIcc = ifSlice3.reduce((a, b) => a + b, 0);
  const IfxIcc = dotVec(ifSlice3, iccSlice3);
  const somaIcc = iccSlice3.reduce((a, b) => a + b, 0);
  const xi2 = ifSlice3.reduce((sum, v) => sum + v * v, 0);

  const matrizX = [
    [1, somaIfIcc],
    [somaIfIcc, xi2],
  ];
  const inversoX = invert2x2(matrizX);
  const matrizIccY = [somaIcc, IfxIcc];
  const resultadoIcc = matVecMul(inversoX, matrizIccY); // [b, a] da reta f(x) = a*x + b

  // ========== ETAPA 4 — Cálculo Reta VNS ==========
  const ifSlice4 = valoresIf.slice(0, 3);
  const vnsSlice4 = valoresVentreferro.slice(0, 3);

  const somaIfVns = ifSlice4.reduce((a, b) => a + b, 0);
  const IfxVns = dotVec(ifSlice4, vnsSlice4);
  const somaVns = vnsSlice4.reduce((a, b) => a + b, 0);

  // Replica Python: usa 1 na posição [0][0] e reutiliza xi2 da etapa 3
  const matrizXVns = [
    [1, somaIfVns],
    [somaIfVns, xi2],
  ];
  const inversoXVns = invert2x2(matrizXVns);
  const matrizVnsY = [somaVns, IfxVns];
  const resultadoVns = matVecMul(inversoXVns, matrizVnsY); // [b', a'] da reta g(x) = a'*x + b'

  // ========== ETAPA 5 — Constantes das Retas para Plotagem ==========
  const maxIf = valoresIf[valoresIf.length - 1];
  const maxVs = valoresVsaturado[valoresVsaturado.length - 1];
  const extendedMax = maxIf + maxIf * 0.4;

  const constanteRetaVns = [];
  const constanteRetaIcc = [];

  for (let x = valoresIf[0]; x < extendedMax; x++) {
    const resVns = resultadoVns[1] * x + resultadoVns[0];
    if (resVns <= maxVs + maxVs * 0.4) {
      constanteRetaVns.push({ x, y: resVns });
    }

    const resIcc = resultadoIcc[1] * x + resultadoIcc[0];
    if (resIcc <= (maxVs + maxVs * 0.4) / 2) {
      constanteRetaIcc.push({ x, y: resIcc });
    }
  }

  // ========== ETAPA 6 — Cálculo XSNS / EFNS / IFNS ==========
  const a = resultadoIcc[1]; // slope ICC
  const b = resultadoIcc[0]; // intercept ICC
  const ax = resultadoVns[1]; // slope VNS
  const bx = resultadoVns[0]; // intercept VNS

  const icc2 = (a / ax) * tensaoFase;
  const xsns = tensaoFase / icc2;
  const xsnsPu = xsns / Zb;

  // EFNS: efns = tensaoFase + (xsns*1j)*InPhi + r*InPhi
  const InPhi = P2R(correnteNominal, phi);
  const xsnsTimesJ_timesInPhi = complexMulImag(xsns, InPhi);
  const rTimesInPhi = complexMulScalar(InPhi, r);
  const efns = complexAdd(
    complexAdd({ re: tensaoFase, im: 0 }, xsnsTimesJ_timesInPhi),
    rTimesInPhi
  );
  const efnsPolar = R2P(efns); // [magnitude, angle]
  const efnsPu = efnsPolar[0] / tensaoFase;

  // IFNS
  const ifns = (efnsPolar[0] - bx) / ax;

  // ========== ETAPA 8 — Cálculo OC e OD ==========
  const OC = (correnteNominal - b) / a;
  const OD = ifFP0 - OC;
  const retaOC = resultadoIcc[1] * OC + resultadoIcc[0];

  // H(x): reta paralela a VNS deslocada por OD
  const by = -(resultadoVns[1] * OD) + tensaoFase;
  const constanteRetaHx = [];

  for (let x = valoresIf[0]; x < extendedMax; x++) {
    const res = resultadoVns[1] * x + by;
    if (res <= maxVs + maxVs * 0.4) {
      constanteRetaHx.push({ x, y: res });
    }
  }

  // ========== ETAPA 11 — Cálculo de XL ==========
  // Ponto 1: mais próximo de tensaoFase na curva de saturação
  let idx = argmin(valoresVsaturado, tensaoFase);
  if (valoresVsaturado[idx] < tensaoFase) {
    idx = idx + 1;
  }

  const indexP1 = idx;

  // Ponto 3: ~1.2x tensaoFase
  const value = valoresVsaturado[idx] * 1.2;
  const idx1 = argmin(valoresVsaturado, value);
  const indexP3 = idx1;

  // Conjunto de pontos para ajuste quadrático
  const PvaloresVS = valoresVsaturado.slice(indexP1, indexP3);
  const PvaloresIf = valoresIf.slice(indexP1, indexP3);

  let VR, IfVR, XL, XLpu;
  let EqCurva;

  if (PvaloresVS.length >= 3 && PvaloresIf.length >= 3) {
    const PvaloresVSReal = [PvaloresVS[0], PvaloresVS[1], PvaloresVS[PvaloresVS.length - 1]];
    const PvaloresIfReal = [PvaloresIf[0], PvaloresIf[1], PvaloresIf[PvaloresIf.length - 1]];

    // Matriz para ajuste quadrático: V = a*If² + b*If + c
    const A = [
      [PvaloresIfReal[0] ** 2, PvaloresIfReal[0], 1],
      [PvaloresIfReal[1] ** 2, PvaloresIfReal[1], 1],
      [PvaloresIfReal[2] ** 2, PvaloresIfReal[2], 1],
    ];
    const AInverso = invert3x3(A);
    const B = [PvaloresVSReal[0], PvaloresVSReal[1], PvaloresVSReal[2]];
    EqCurva = matVecMul(AInverso, B); // [a, b, c]

    // Bhaskara: interseção curva quadrática com H(x)
    const delta = (EqCurva[1] - ax) ** 2 - 4 * EqCurva[0] * (EqCurva[2] - by);
    const sqrtDelta = Math.sqrt(Math.max(0, delta));
    const bhaskara = (-(EqCurva[1] - ax) + sqrtDelta) / (2 * EqCurva[0]);
    const bhaskara1 = (-(EqCurva[1] - ax) - sqrtDelta) / (2 * EqCurva[0]);

    if (bhaskara > PvaloresIfReal[0] && bhaskara < PvaloresIfReal[2]) {
      IfVR = bhaskara;
    } else {
      IfVR = bhaskara1;
    }
    VR = EqCurva[0] * IfVR ** 2 + EqCurva[1] * IfVR + EqCurva[2];

    XL = (VR - tensaoFase) / correnteNominal;
    XLpu = XL / Zb;
  } else {
    VR = tensaoFase;
    IfVR = 0;
    XL = 0;
    XLpu = 0;
    EqCurva = [0, 0, 0];
  }

  // ========== ETAPA 12 — DeltaIf e Regulação ==========
  const correntePu = 1;
  const VRFPpu_complex = complexAdd(
    { re: 1, im: 0 },
    complexMulImag(XLpu, P2R(correntePu, -((Math.acos(FP) * 180) / Math.PI)))
  );
  const VRFP = R2P(VRFPpu_complex);
  const VRFPV = VRFP[0] * tensaoFase;

  const ifnsRegulacao = argmin(valoresIf, ifns);
  const iffp0Regulacao = argmin(valoresIf, ifFP0);

  const ponto1 = (VRFPV - resultadoVns[0]) / resultadoVns[1];

  // Segundo Bhaskara para DeltaIf
  const Ddelta = EqCurva[1] ** 2 - 4 * EqCurva[0] * (EqCurva[2] - VRFPV);
  const DsqrtDelta = Math.sqrt(Math.max(0, Ddelta));
  const Dbhaskara = (-EqCurva[1] + DsqrtDelta) / (2 * EqCurva[0]);
  const Dbhaskara1 = (-EqCurva[1] - DsqrtDelta) / (2 * EqCurva[0]);

  let IfER, ER;
  if (PvaloresIf.length >= 3) {
    const PvaloresIfReal = [PvaloresIf[0], PvaloresIf[1], PvaloresIf[PvaloresIf.length - 1]];
    if (Dbhaskara > PvaloresIfReal[0] && Dbhaskara < PvaloresIfReal[2]) {
      IfER = Dbhaskara;
    } else {
      IfER = Dbhaskara1;
    }
  } else {
    IfER = Dbhaskara;
  }
  ER = EqCurva[0] * IfER ** 2 + EqCurva[1] * IfER + EqCurva[2];

  const ponto2 = IfER;
  const DeltaIf = ponto2 - ponto1;

  // ========== ETAPA 13 — Correção Final ==========
  const indexP1VR = ifnsRegulacao;
  const indexP3VR = iffp0Regulacao;

  let VCorrecao = 0;
  let ifCorrecao = valoresIf[ifnsRegulacao] + (ponto2 - ponto1);

  if (indexP3VR > indexP1VR && indexP3VR < valoresVsaturado.length) {
    const PvaloresVSR = valoresVsaturado.slice(indexP1VR, indexP3VR + 1);
    const PvaloresIfRR = valoresIf.slice(indexP1VR, indexP3VR + 1);

    if (PvaloresVSR.length >= 3 && PvaloresIfRR.length >= 3) {
      const PvaloresVSRReal = [PvaloresVSR[0], PvaloresVSR[1], PvaloresVSR[PvaloresVSR.length - 1]];
      const PvaloresIfRReal = [PvaloresIfRR[0], PvaloresIfRR[1], PvaloresIfRR[PvaloresIfRR.length - 1]];

      const AR = [
        [PvaloresIfRReal[0] ** 2, PvaloresIfRReal[0], 1],
        [PvaloresIfRReal[1] ** 2, PvaloresIfRReal[1], 1],
        [PvaloresIfRReal[2] ** 2, PvaloresIfRReal[2], 1],
      ];
      const ARInverso = pinvert3x3(AR);
      const BR = [PvaloresVSRReal[0], PvaloresVSRReal[1], PvaloresVSRReal[2]];
      const EqCurvaR = matVecMul(ARInverso, BR);

      VCorrecao =
        EqCurvaR[0] * ifCorrecao ** 2 +
        EqCurvaR[1] * ifCorrecao +
        EqCurvaR[2];
    }
  }

  // ========== Retorno ==========
  return {
    // Valores calculados
    tensaoFase,
    correnteNominal,
    phi,
    Zb,
    xsns,
    xsnsPu,
    efnsPolar, // [magnitude, angle]
    efnsPu,
    ifns,
    OC,
    OD,
    retaOC,
    XL,
    XLpu,
    VR,
    IfVR,
    VRFPV,
    ponto1,
    ponto2,
    DeltaIf,
    VCorrecao,
    ifCorrecao,
    ifnsRegulacao,
    iffp0Regulacao,

    // Dados para gráficos
    constanteRetaVns,
    constanteRetaIcc,
    constanteRetaHx,
    resultadoIcc,
    resultadoVns,

    // Dados de entrada processados
    valoresIf,
    valoresVsaturado,
    valoresVentreferro,
    valoresIcc,
    tensaoLinha,
    ifFP0,
  };
}

// Encontra índice do valor mais próximo de target no array
function argmin(arr, target) {
  let minIdx = 0;
  let minDiff = Math.abs(arr[0] - target);
  for (let i = 1; i < arr.length; i++) {
    const diff = Math.abs(arr[i] - target);
    if (diff < minDiff) {
      minDiff = diff;
      minIdx = i;
    }
  }
  return minIdx;
}
