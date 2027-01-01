// Todo el sonido se sintetiza: motor, viento, efectos, voces y una música que pierde instrumentos al subir.
import { acota, mezcla } from './ruido.js';
let A = null, gM, gMus, gEf, ruidoB, mot, vien, turb, listo = false; export const VOL = { general: 0.8, musica: 0.6, efectos: 0.9 };
const f0 = n => 440 * Math.pow(2, (n - 69) / 12);
export function iniciaSonido() {
  if (A) { if (A.state === 'suspended') A.resume().catch(() => {}); return; } const X = window.AudioContext || window.webkitAudioContext; if (!X) return;
  try { A = new X(); } catch { return; } gM = A.createGain(); const comp = A.createDynamicsCompressor(); gM.connect(comp).connect(A.destination); gMus = A.createGain(); gEf = A.createGain(); gEf.connect(gM);
  const rev = A.createConvolver(), L = A.sampleRate * 2.6, ib = A.createBuffer(2, L, A.sampleRate); for (let c = 0; c < 2; c++) { const d = ib.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3); } rev.buffer = ib; const gR = A.createGain(); gR.gain.value = 0.35; gMus.connect(gM); gMus.connect(rev).connect(gR).connect(gM);
  ruidoB = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); { const d = ruidoB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const bucle = (tipo, fr, q) => { const s = A.createBufferSource(); s.buffer = ruidoB; s.loop = true; const f = A.createBiquadFilter(); f.type = tipo; f.frequency.value = fr; f.Q.value = q; const g = A.createGain(); g.gain.value = 0; s.connect(f).connect(g).connect(gEf); s.start(); return { f, g }; };
  vien = bucle('bandpass', 500, 0.7); turb = bucle('bandpass', 1400, 1.2); const ru = bucle('lowpass', 300, 0.5);
  const o1 = A.createOscillator(), o2 = A.createOscillator(), am = A.createOscillator(), ga = A.createGain(), fl = A.createBiquadFilter(), g = A.createGain(); o1.type = 'sawtooth'; o2.type = 'square'; am.type = 'triangle'; fl.type = 'lowpass'; fl.frequency.value = 400; g.gain.value = 0; ga.gain.value = 0; const cu = A.createGain(); cu.gain.value = 1; o1.connect(fl); o2.connect(fl); fl.connect(cu).connect(g).connect(gEf); am.connect(ga).connect(cu.gain); o1.start(); o2.start(); am.start(); mot = { o1, o2, am, ga, fl, g, ru };
  listo = true; volumen();
}
export function volumen() { if (!A) return; gM.gain.value = VOL.general; gMus.gain.value = VOL.musica * 0.55; gEf.gain.value = VOL.efectos; }
export function calla(si) { if (!A) return; if (si) A.suspend().catch(() => {}); else A.resume().catch(() => {}); }
const suave = (p, v, k = 0.08) => p.setTargetAtTime(v, A.currentTime, k);
/** Sonido continuo del vuelo. */
export function ambiente(e) {
  if (!listo || A.state !== 'running') return; const s = acota(e.v / 200, 0, 1.3), ai = acota(e.rho * 1.3, 0, 1);
  suave(vien.g.gain, e.activo ? (s * s * 0.34 + e.raspa * 0.22) * ai : 0); suave(vien.f.frequency, 260 + s * 1100 + e.raspa * 700); suave(turb.g.gain, e.activo && e.turbo ? 0.20 : 0, 0.05);
  const m = e.activo ? e.emp : 0, c = e.motor === 'cohete', t = e.motor === 'turbina'; suave(mot.g.gain, c ? 0 : m * (t ? 0.05 : 0.085) + (e.activo && e.gas > 0 ? 0.01 : 0)); suave(mot.ru.g.gain, c ? m * 0.6 : t ? m * 0.14 : 0); suave(mot.ru.f.frequency, c ? 260 + m * 260 : 900);
  const base = t ? 190 + m * 260 + s * 120 : 52 + m * 34 + s * 22; suave(mot.o1.frequency, base); suave(mot.o2.frequency, base * (t ? 2.01 : 0.502)); suave(mot.fl.frequency, t ? 1500 : 320 + m * 500); suave(mot.am.frequency, 17 + m * 9); suave(mot.ga.gain, t ? 0.05 : 0.5);
}
function toca(fr, d, { tipo = 'triangle', v = 0.2, at = 0.005, t = 0, a = gEf, fin = null, filtro = 0, pan = 0 } = {}) {
  if (!listo) return; const k = A.currentTime + t, o = A.createOscillator(), g = A.createGain(); o.type = tipo; o.frequency.setValueAtTime(fr, k); if (fin) o.frequency.exponentialRampToValueAtTime(fin, k + d); g.gain.setValueAtTime(0.0001, k); g.gain.linearRampToValueAtTime(v, k + at); g.gain.exponentialRampToValueAtTime(0.0001, k + d); let s = o; if (filtro) { const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filtro; s.connect(f); s = f; } s.connect(g); if (pan && A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(a); } else g.connect(a); o.start(k); o.stop(k + d + 0.05);
}
function soplo(d, { f = 800, v = 0.3, t = 0, tipo = 'bandpass', fin = f, q = 1 } = {}) { if (!listo) return; const k = A.currentTime + t, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = ruidoB; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, k); b.frequency.exponentialRampToValueAtTime(fin, k + d); g.gain.setValueAtTime(v, k); g.gain.exponentialRampToValueAtTime(0.0001, k + d); s.connect(b).connect(g).connect(gEf); s.start(k, Math.random()); s.stop(k + d + 0.05); }
const ESC = [0, 2, 4, 7, 9];
export const son = {
  mueve: () => toca(520, 0.05, { v: 0.05 }), ok: () => { toca(520, 0.10, { v: 0.10 }); toca(780, 0.16, { v: 0.10, t: 0.06 }); }, atras: () => toca(390, 0.12, { v: 0.09, fin: 260 }), no: () => toca(150, 0.2, { v: 0.16, tipo: 'square', filtro: 600 }),
  coge: n => { const k = f0(72 + ESC[n % 5] + 12 * Math.floor((n % 10) / 5)); toca(k, 0.35, { v: 0.13 }); toca(k * 2, 0.25, { v: 0.05, t: 0.04 }); }, aro: n => { for (let i = 0; i < 3; i++) toca(f0(67 + ESC[(n + i) % 5] + (n % 15 > 9 ? 12 : 0)), 0.5, { v: 0.10, t: i * 0.05, tipo: 'sine' }); soplo(0.35, { f: 900, fin: 3400, v: 0.12 }); },
  globo: () => { soplo(0.10, { f: 2200, v: 0.35 }); toca(300, 0.25, { fin: 640, v: 0.13 }); }, golpe: f => { soplo(0.35, { f: 420, fin: 90, v: 0.3 + f * 0.5, tipo: 'lowpass' }); toca(110, 0.3, { fin: 42, v: 0.3, tipo: 'sine' }); }, roto: () => { soplo(1.2, { f: 1400, fin: 80, v: 0.8, tipo: 'lowpass' }); toca(200, 1.1, { fin: 40, v: 0.25, tipo: 'sawtooth', filtro: 700 }); },
  tonel: () => soplo(0.4, { f: 500, fin: 2400, v: 0.25 }), gancho: () => { toca(900, 0.12, { fin: 300, v: 0.14 }); soplo(0.15, { f: 2500, v: 0.14 }); }, suelta: () => toca(300, 0.16, { fin: 900, v: 0.12 }), pulso: () => { toca(1180, 0.9, { tipo: 'sine', v: 0.16 }); toca(1180, 0.9, { tipo: 'sine', v: 0.06, t: 0.35 }); }, eco: (d, p) => toca(1560, 0.35, { tipo: 'sine', v: 0.12, t: d, pan: p }),
  foto: () => { soplo(0.05, { f: 3800, v: 0.5 }); soplo(0.06, { f: 2400, v: 0.4, t: 0.09 }); }, lanza: () => { toca(70, 0.7, { fin: 200, v: 0.4, tipo: 'sawtooth', filtro: 500 }); soplo(1.1, { f: 300, fin: 2200, v: 0.5 }); }, tensa: k => toca(120 + k * 340, 0.06, { v: 0.08, tipo: 'square', filtro: 900 }), carraca: () => { soplo(0.03, { f: 3000, v: 0.22, q: 3 }); toca(210, 0.04, { v: 0.08, tipo: 'square' }); }, caja: () => { soplo(0.25, { f: 300, v: 0.4, tipo: 'lowpass' }); [0, 4, 7, 12].forEach((n, i) => toca(f0(67 + n), 0.6, { t: 0.12 + i * 0.08, v: 0.13 })); },
  descubre: () => [0, 7, 12, 16, 19].forEach((n, i) => toca(f0(60 + n), 1.6, { t: i * 0.11, v: 0.12, a: gMus, tipo: 'sine' })), nivel: () => [0, 4, 7, 12, 16].forEach((n, i) => toca(f0(65 + n), 0.5, { t: i * 0.07, v: 0.13 })), chispa: () => soplo(0.05, { f: 2600 + Math.random() * 3000, v: 0.09, q: 2 }), nota: (n, d = 0.4) => { toca(f0(60 + [0, 4, 7, 11][n]), d, { v: 0.2 }); toca(f0(72 + [0, 4, 7, 11][n]), d, { v: 0.07, tipo: 'sine' }); },
  ballena: () => { toca(95, 2.6, { tipo: 'sine', fin: 150, v: 0.26, at: 0.5 }); toca(190, 2.9, { tipo: 'sine', fin: 128, v: 0.13, at: 0.8, t: 0.5 }); }, aviso: () => { toca(880, 0.09, { tipo: 'square', v: 0.06, filtro: 2000 }); toca(880, 0.09, { tipo: 'square', v: 0.06, t: 0.15, filtro: 2000 }); }, estatica: v => soplo(0.08, { f: 1500, v: v * 0.16 }),
  morse: largo => toca(620, largo ? 0.62 : 0.16, { tipo: 'sine', v: 0.22, at: 0.01 }), pase: () => soplo(0.5, { f: 1600, fin: 300, v: 0.5 }),
  voz: quien => { const b = { bruno: 105, olmo: 300, vega: 190, ines: 165, eco: 620 }[quien] || 160; for (let i = 0; i < 7; i++) toca(b * (0.85 + Math.random() * 0.4), 0.09, { t: i * 0.085, v: 0.055, tipo: quien === 'eco' ? 'sine' : 'sawtooth', filtro: quien === 'olmo' ? 2600 : 1100 }); },
};
// ── Música generativa: acordes lentos, arpegio pulsado y una melodía que se queda sola.
let prox = 0, pasoN = 0, acorde = 0, mel = 4; const PROG = [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [-5, -1, 2, 7]], PROG_M = [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]];
export function musica({ alt = 0, tono = 0, menor = false, tension = 0, calma = false }) {
  if (!listo || A.state !== 'running' || VOL.musica < 0.01) return; if (prox < A.currentTime) prox = A.currentTime + 0.05; const P = menor ? PROG_M : PROG;
  while (prox < A.currentTime + 0.25) { const t = prox - A.currentTime, i = pasoN % 16, c = P[acorde % 4], r = 57 + tono; if (i === 0) { c.forEach((n, k) => { for (const d of [-0.05, 0.05]) toca(f0(r + n + d), 4.6, { tipo: 'sawtooth', filtro: 520 + (1 - alt) * 300, v: 0.022, at: 1.4, t, a: gMus, pan: k % 2 ? 0.4 : -0.4 }); }); if (alt < 0.55) toca(f0(r - 24 + c[0]), 3.4, { tipo: 'triangle', v: 0.13, at: 0.05, t, a: gMus }); }
    if (alt < 0.72 && !calma && (i % 2 === 0 || Math.random() < 0.25) && Math.random() > alt * 0.8) toca(f0(r + 12 + c[(i / 2 | 0) % 4]), 0.7, { tipo: 'triangle', v: 0.045 + Math.random() * 0.02, t, a: gMus, pan: Math.sin(pasoN) * 0.5 });
    if (Math.random() < mezcla(0.16, 0.07, alt) && i % 2 === 0) { mel = acota(mel + Math.floor(Math.random() * 5) - 2, 0, 9); toca(f0(r + 12 + (menor ? [0, 3, 5, 7, 10] : ESC)[mel % 5] + 12 * Math.floor(mel / 5)), 2.2, { tipo: 'sine', v: 0.085, at: 0.02, t, a: gMus }); }
    if (tension > 0.3 && i % 4 === 0) toca(f0(r - 24), 0.3, { tipo: 'square', filtro: 260, v: 0.12 * tension, t, a: gMus });
    prox += mezcla(0.27, 0.36, alt); if (++pasoN % 16 === 0) acorde++; }
}
