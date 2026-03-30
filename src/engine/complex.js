// Operações com números complexos (equivalente ao Python complex)

export function P2R(r, phiDeg) {
  const phiRad = (phiDeg * Math.PI) / 180;
  return {
    re: r * Math.cos(phiRad),
    im: r * Math.sin(phiRad),
  };
}

export function R2P(c) {
  const magnitude = Math.sqrt(c.re * c.re + c.im * c.im);
  const angleDeg = (Math.atan2(c.im, c.re) * 180) / Math.PI;
  return [magnitude, angleDeg];
}

export function complexAdd(a, b) {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function complexMul(a, b) {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

export function complexMulScalar(c, s) {
  return { re: c.re * s, im: c.im * s };
}

// Multiplica escalar imaginário puro (s*1j) por complexo c
// (0 + s*j) * (a + b*j) = -s*b + s*a*j
export function complexMulImag(s, c) {
  return {
    re: -s * c.im,
    im: s * c.re,
  };
}
