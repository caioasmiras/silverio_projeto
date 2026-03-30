// Operações de álgebra linear

export function invert2x2(m) {
  // m = [[a, b], [c, d]]
  const det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
  if (Math.abs(det) < 1e-15) throw new Error('Matriz singular');
  return [
    [m[1][1] / det, -m[0][1] / det],
    [-m[1][0] / det, m[0][0] / det],
  ];
}

export function invert3x3(m) {
  const a = m[0][0], b = m[0][1], c = m[0][2];
  const d = m[1][0], e = m[1][1], f = m[1][2];
  const g = m[2][0], h = m[2][1], k = m[2][2];

  const det =
    a * (e * k - f * h) -
    b * (d * k - f * g) +
    c * (d * h - e * g);

  if (Math.abs(det) < 1e-15) throw new Error('Matriz singular');

  // Adjugada = transposta da matriz de cofatores
  const adj = [
    [e * k - f * h, -(b * k - c * h), b * f - c * e],
    [-(d * k - f * g), a * k - c * g, -(a * f - c * d)],
    [d * h - e * g, -(a * h - b * g), a * e - b * d],
  ];

  return adj.map(row => row.map(v => v / det));
}

// Pseudo-inversa via (A^T * A)^-1 * A^T para 3x3
export function pinvert3x3(m) {
  // Para matrizes quadradas 3x3, tenta inversão direta
  try {
    return invert3x3(m);
  } catch {
    // Fallback: pseudo-inversa
    const mt = transpose(m);
    const mtm = matMul(mt, m);
    const mtmInv = invert3x3(mtm);
    return matMul(mtmInv, mt);
  }
}

export function transpose(m) {
  const rows = m.length;
  const cols = m[0].length;
  const result = [];
  for (let j = 0; j < cols; j++) {
    result[j] = [];
    for (let i = 0; i < rows; i++) {
      result[j][i] = m[i][j];
    }
  }
  return result;
}

export function matMul(a, b) {
  const rows = a.length;
  const cols = b[0].length;
  const inner = b.length;
  const result = [];
  for (let i = 0; i < rows; i++) {
    result[i] = [];
    for (let j = 0; j < cols; j++) {
      let sum = 0;
      for (let k = 0; k < inner; k++) {
        sum += a[i][k] * b[k][j];
      }
      result[i][j] = sum;
    }
  }
  return result;
}

export function dotVec(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

// Multiplica matriz por vetor: result = M * v
export function matVecMul(m, v) {
  return m.map(row => dotVec(row, v));
}
