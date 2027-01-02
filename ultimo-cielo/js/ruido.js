// Ruido determinista: el mundo es siempre el mismo en todas las partidas.
export function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const h2 = (x, y, s) => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const suave = t => t * t * (3 - 2 * t);
/** Ruido de valor 2D en [0,1]. `per` lo hace repetirse cada `per` celdas. */
export function ruido(x, y, s = 0, per = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), u = suave(x - xi), v = suave(y - yi);
  const m = per ? n => ((n % per) + per) % per : n => n;
  const a = h2(m(xi), m(yi), s), b = h2(m(xi + 1), m(yi), s), c = h2(m(xi), m(yi + 1), s), d = h2(m(xi + 1), m(yi + 1), s);
  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
}
export function fbm(x, y, s = 0, oct = 4, per = 0) {
  let a = 0.5, t = 0, n = 0, f = 1;
  for (let i = 0; i < oct; i++) { t += a * ruido(x * f, y * f, s + i * 17, per * f); n += a; a *= 0.5; f *= 2; }
  return t / n;
}
export const cresta = (x, y, s = 0, oct = 4) => {
  let a = 0.5, t = 0, n = 0, f = 1;
  for (let i = 0; i < oct; i++) { const r = 1 - Math.abs(ruido(x * f, y * f, s + i * 31) * 2 - 1); t += a * r * r; n += a; a *= 0.5; f *= 2.05; }
  return t / n;
};
export const ruido3 = (x, y, z, s = 0) => (ruido(x + z * 0.37, y - z * 0.71, s) + ruido(y + 7.3, z + x * 0.3, s + 5) + ruido(z - 3.1, x - y * 0.4, s + 9)) / 3;
export const paso01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mezcla = (a, b, t) => a + (b - a) * t;
export const acota = (x, a, b) => Math.min(b, Math.max(a, x));
