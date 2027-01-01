// Lee el mando de la Steam Deck directamente de /dev/hidraw: giroscopio, acelerómetro, los dos pads, sticks y botones traseros.
// Solo lee. No cambia ningún ajuste del mando: de eso se encarga Steam. La disposición de bytes es la de SDL 2.32.
const fs = require('fs'), path = require('path');

const L = { r2: 0x1, l2: 0x2, r1: 0x4, l1: 0x8, y: 0x10, b: 0x20, x: 0x40, a: 0x80, arriba: 0x100, der: 0x200, izq: 0x400, abajo: 0x800, ver: 0x1000, menu: 0x4000, l5: 0x8000, r5: 0x10000, l3: 0x400000, r3: 0x4000000 };
const H = { l4: 0x200, r4: 0x400 }, TOCA_I = 0x80000, TOCA_D = 0x100000, GIRO = 2000 * Math.PI / 180 / 32768, G = 2 / 32768;

/** Traduce un informe de 64 bytes al estado que entiende el juego, o null si no es del mando. Abajo es positivo. */
function traduce(d) {
  if (d.length < 64 || d[0] !== 1 || d[1] !== 0 || d[2] !== 0x09 || d[3] !== 64) return null;
  const bl = d.readUInt32LE(8), bh = d.readUInt32LE(12), s = o => Math.max(-1, d.readInt16LE(o) / 32767), b = {};
  for (const k in L) b[k] = !!(bl & L[k]); for (const k in H) b[k] = !!(bh & H[k]);
  const pix = s(16), piy = -s(18), pdx = s(20), pdy = -s(22);
  return { b, pi: !!(bl & TOCA_I) || !!(pix || piy), pd: !!(bl & TOCA_D) || !!(pdx || pdy), pix, piy, pdx, pdy,
    ax: d.readInt16LE(24) * G, ay: d.readInt16LE(28) * G, az: -d.readInt16LE(26) * G, gx: d.readInt16LE(30) * GIRO, gy: d.readInt16LE(34) * GIRO, gz: -d.readInt16LE(32) * GIRO,
    lt: d.readUInt16LE(44) / 32767, rt: d.readUInt16LE(46) / 32767, lx: s(48), ly: -s(50), rx: s(52), ry: -s(54) };
}
/** Junta varios informes (llegan cada 4 ms): media del giroscopio y ningún botón perdido. */
function junta(A) {
  const u = A[A.length - 1], r = { ...u, b: { ...u.b } }; for (const k of ['gx', 'gy', 'gz', 'ax', 'ay', 'az']) r[k] = A.reduce((s, e) => s + e[k], 0) / A.length;
  for (const e of A) for (const k in e.b) if (e.b[k]) r.b[k] = true; return r;
}
/** Nodos hidraw de la Deck (USB 28de:1205). Ratón, teclado y mando comparten identificador. */
function candidatos(sys = '/sys/class/hidraw') {
  try { return fs.readdirSync(sys).filter(n => { try { return /HID_ID=[0-9A-F]+:000028DE:00001205/i.test(fs.readFileSync(path.join(sys, n, 'device/uevent'), 'utf8')); } catch { return false; } }).map(n => '/dev/' + n); } catch { return []; }
}
/** Empieza a leer y llama a `da(estado)` unas 125 veces por segundo. Reintenta si el mando aparece más tarde. Devuelve una función para parar. */
function escucha(da, { rutas = candidatos, cada = 8, aviso = () => {} } = {}) {
  let vivo = true, pend = [], bueno = null, abiertos = new Map();
  const abre = ruta => { const f = fs.createReadStream(ruta, { highWaterMark: 64 }); abiertos.set(ruta, f);
    f.on('data', d => { for (let i = 0; i + 64 <= d.length; i += 64) { const e = traduce(d.subarray(i, i + 64)); if (!e) continue; if (!bueno) { bueno = ruta; aviso(`Mando de la Deck en ${ruta}`); } if (bueno === ruta && pend.push(e) > 50) pend.shift(); } });
    const fin = e => { if (e && e.code) aviso(`${ruta}: ${e.code}`); abiertos.delete(ruta); if (bueno === ruta) bueno = null; }; f.on('error', fin); f.on('close', () => fin()); };
  const busca = () => { if (vivo && !bueno) for (const r of rutas()) if (!abiertos.has(r)) abre(r); }; busca();
  const t1 = setInterval(busca, 3000), t2 = setInterval(() => { if (pend.length) { const A = pend; pend = []; da(junta(A)); } }, cada);
  return () => { vivo = false; clearInterval(t1); clearInterval(t2); for (const f of abiertos.values()) f.destroy(); };
}
module.exports = { traduce, junta, candidatos, escucha };
