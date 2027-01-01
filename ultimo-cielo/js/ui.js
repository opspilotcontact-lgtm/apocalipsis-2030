// Interfaz en DOM: foco con mando, avisos, radio, historias y paneles. No sabe nada del vuelo.
import { E, boton } from './entrada.js';
import { son } from './sonido.js';
import { VOCES } from './historia.js';

const $ = id => document.getElementById(id);
export const tec = k => `<span class="tec">${boton(k)}</span>`;
const capa = $('capa');
let acc = {}, sel = null, rep = 0, alAtras = null, alMover = null, extra = {};
/** Abre un panel. op: {acciones:{clave:fn}, atras:fn, mover:fn(el), teclas:{boton:fn}, foco:selector} */
export function panel(html, op = {}) {
  const y = op.mantiene ? capa.querySelector('.cuerpo')?.scrollTop || 0 : 0, k = op.mantiene && sel ? sel.dataset.k : null;
  capa.innerHTML = html; capa.classList.add('on'); acc = op.acciones || {}; alAtras = op.atras || null; alMover = op.mover || null; extra = op.teclas || {}; sel = null;
  const c = capa.querySelector('.cuerpo'); if (c && y) c.scrollTop = y;
  pon((k && capa.querySelector(`.f[data-k="${CSS.escape(k)}"]`)) || (op.foco && capa.querySelector(op.foco)) || capa.querySelector('.f'), true);
}
export function cierra() { capa.classList.remove('on'); capa.innerHTML = ''; acc = {}; extra = {}; alAtras = alMover = sel = null; }
export const abierto = () => capa.classList.contains('on');
function pon(el, callado) { if (!el || el === sel) return; if (sel) sel.classList.remove('sel'); sel = el; el.classList.add('sel'); el.scrollIntoView({ block: 'nearest' }); if (!callado) son.mueve(); if (alMover) alMover(el); }
function pulsa(el) { const f = acc[el.dataset.k] || acc[(el.dataset.k || '').split(':')[0]]; if (f) f((el.dataset.k || '').split(':').slice(1).join(':'), el); }
capa.addEventListener('click', e => { const el = e.target.closest('.f'); if (el) { pon(el, true); pulsa(el); } });
capa.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const el = e.target.closest('.f'); if (el) pon(el); });
/** Busca el vecino más natural en la dirección pulsada. */
function vecino(dx, dy) {
  const L = [...capa.querySelectorAll('.f')]; if (!sel || !sel.isConnected) return L[0]; const a = sel.getBoundingClientRect(); let m = null, d = 1e9;
  for (const e of L) { if (e === sel) continue; const b = e.getBoundingClientRect(); const ox = Math.max(0, b.left - a.right, a.left - b.right), oy = Math.max(0, b.top - a.bottom, a.top - b.bottom), cx = b.left + b.width / 2 - a.left - a.width / 2, cy = b.top + b.height / 2 - a.top - a.height / 2; if (dx ? cx * dx <= 2 || ox <= 0 && oy > 0 : cy * dy <= 2 || oy <= 0 && ox > 0) continue; const q = dx ? Math.abs(cx) + oy * 6 + Math.abs(cy) * 0.5 : Math.abs(cy) + ox * 1.5 + Math.abs(cx) * 0.25; if (q < d) { d = q; m = e; } } return m;
}
export function pasoPanel(dt) {
  if (!abierto()) return; const h = E.on, x = (h.der || E.x > 0.6 ? 1 : 0) - (h.izq || E.x < -0.6 ? 1 : 0), y = (h.abajo || E.y > 0.6 ? 1 : 0) - (h.arriba || E.y < -0.6 ? 1 : 0);
  if (x || y) { if (rep <= 0) { const v = y ? vecino(0, y) : vecino(x, 0); if (v) pon(v); else if (y) { const c = capa.querySelector('.cuerpo,.hoja'); if (c) c.scrollTop += y * 60; } rep = rep < -0.5 ? 0.32 : 0.13; } rep -= dt; } else rep = -1;
  const c = capa.querySelector('.cuerpo'); if (c && Math.abs(E.ry) > 0.2) c.scrollTop += E.ry * dt * 900;
  for (const k in extra) if (E.pulsa[k]) { extra[k](); return; }
  if (E.pulsa.a && sel && sel.isConnected) pulsa(sel); else if ((E.pulsa.b || E.pulsa.menu) && alAtras) { son.atras(); alAtras(); }
}
// ── Avisos breves
export function aviso(t, c = 'var(--turq)') { const d = document.createElement('div'); d.textContent = t; d.style.setProperty('--c', c); $('avisos').prepend(d); while ($('avisos').children.length > 4) $('avisos').lastChild.remove(); setTimeout(() => d.classList.add('va'), 2800); setTimeout(() => d.remove(), 3300); }
let tC = 0; export function cartel(a, b = '', s = 3.6) { $('cartel').innerHTML = `<b></b><span></span>`; $('cartel').firstChild.textContent = a; $('cartel').lastChild.textContent = b; $('cartel').classList.add('on'); clearTimeout(tC); tC = setTimeout(() => $('cartel').classList.remove('on'), s * 1000); }
let tutTxt = ''; export function tuto(t) { if (t === tutTxt) return; tutTxt = t; if (t) $('tuto').innerHTML = t; $('tuto').classList.toggle('on', !!t); }
// ── Radio: una cola de voces que no interrumpe el vuelo
const cola = []; let tR = 0;
export function radio(quien, textos) { for (const t of [].concat(textos)) cola.push([quien, t]); }
export const callaRadio = () => { cola.length = 0; tR = 0; $('radio').classList.remove('on'); };
export function pasoRadio(dt) { if (tR > 0) { tR -= dt; if (tR <= 0) { $('radio').classList.remove('on'); if (!cola.length) return; tR = -0.35; } return; } if (tR < 0) { tR = Math.min(0, tR + dt); return; } if (!cola.length) return; const [q, t] = cola.shift(), v = VOCES[q]; $('radio').innerHTML = `<b></b> <span class="t"></span>`; $('radio').firstChild.textContent = v.nombre + ':'; $('radio').lastChild.textContent = t; $('radio').style.setProperty('--c', v.c); $('radio').classList.add('on'); son.voz(q); tR = 2.2 + t.length * 0.052; }
// ── Historias a pantalla completa
let hist = null;
export function historia(textos, clase = '') { return new Promise(res => { hist = { L: textos.map(t => typeof t === 'string' ? { t, c: clase } : { t: t.t, c: t.v || clase }), i: -1, res, t: 0 }; $('historia').classList.add('on'); sigue(); }); }
function sigue() { const h = hist; if (!h) return; h.i++; h.t = 0; if (h.i >= h.L.length) { hist = null; $('historia').classList.remove('on'); h.res(); return; } const o = h.L[h.i]; $('historia').innerHTML = `<p class="${o.c}"></p><small>${E.modo === 'tactil' ? 'Toca para seguir' : tec('a') + ' seguir &nbsp; ' + tec('b') + ' saltar'}</small>`; $('historia').firstChild.textContent = o.t; if (o.c) son.voz(o.c); }
$('historia').addEventListener('click', () => { if (hist && hist.t > 0.25) sigue(); });
export const hayHistoria = () => !!hist;
export function pasoHistoria(dt) { if (!hist) return; hist.t += dt; if (hist.t < 0.25) return; if (E.pulsa.a || E.pulsa.x) sigue(); else if (E.pulsa.b) { hist.i = hist.L.length; sigue(); } }
// ── Velo de carga
export const velo = { async on(t = '') { $('velo').classList.add('on'); this.pon(t, 0); await new Promise(r => setTimeout(r, 460)); }, async pon(t, k) { const v = $('velo'); if (t) v.querySelector('span').textContent = t; if (k !== undefined) v.querySelector('i').style.width = k * 100 + '%'; await new Promise(r => { let h = 0; const f = () => { if (!h) { h = 1; r(); } }; requestAnimationFrame(f); setTimeout(f, 40); }); }, off() { $('velo').classList.remove('on'); } };
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
