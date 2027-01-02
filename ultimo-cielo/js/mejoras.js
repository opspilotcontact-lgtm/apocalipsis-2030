// La mesa de mejoras: qué cambia, cuánto más lejos llegas y la fiesta de estrenarlo.
import * as P from './partida.js';
import { PIEZAS, pesoDe } from './piezas.js';
import { techo, km, FIS, TECHO } from './vuelo.js';
import { MATERIALES, DEF, rampas } from './mundo.js';
import { LUGARES } from './lugares.js';
import { objetivo } from './salida.js';
import { tec, esc } from './ui.js';
import { E } from './entrada.js';
import { acota } from './ruido.js';

const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const ICONO = {
  motor: svg('<circle cx="12" cy="12" r="2.6"/><path d="M12 9.4C10 6 10.6 3 12 2c1.400 1 2 4 0 7.400M14.300 13.300c3.900.1 6.200 2.100 6.400 3.800-1.600.7-4.500-.3-6.400-3.800M9.700 13.300c-3.900.1-6.200 2.100-6.400 3.800 1.600.7 4.500-.3 6.400-3.800"/>'),
  alas: svg('<path d="M12 5v14M12 9 2 13.500V16l10-2.500L22 16v-2.500zM9 20.500l3-1.500 3 1.500"/>'),
  deposito: svg('<path d="M8 4h8M9.500 4v3M14.500 4v3"/><rect x="6" y="7" width="12" height="14" rx="4"/><path d="M6 13c2-1.500 4 1.500 6 0s4 1.500 6 0"/>'),
  casco: svg('<path d="M12 2.500 20 5.500V12c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V5.500zM12 2.500v19M4 11h16"/>'),
  turbo: svg('<path d="M13.500 2 5 13.500h5.500L9.500 22 19 9.500h-6z"/>'),
  timon: svg('<path d="M5 20 9 4h4l2 16zM15 12h4l1 8h-5M8 13h6"/>'),
  rampa: svg('<path d="M2 20h20L20 5zM8 20v-4M13 20v-8M18 20V8.500"/>'),
  chasis: svg('<path d="M2 12c4-6 16-6 20 0-4 6-16 6-20 0zM7 8.500v7M12 7.500v9M17 8.500v7"/>'),
};
const es = (v, d = 0) => (d ? v.toFixed(d) : String(Math.round(v))).replace('.', ','), num = n => Math.round(n).toLocaleString('es-ES'), reloj = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const cima = () => FIS.tierra ? TECHO : FIS.techo;
export const alturaTxt = t => t >= cima() - 60 ? 'al espacio' : `${es(km(t), km(t) < 40 ? 1 : 0)} km`;
let memo = {}; export const alcanceDe = (b = P.S.build, m = P.mods()) => { const k = JSON.stringify([b, m, P.S.mundo, P.S.base]); if (Object.keys(memo).length > 300) memo = {}; return memo[k] ?? (memo[k] = techo(b, rampas[P.S.base] ? rampas[P.S.base].base.y : 130, m)); };
/** Las cifras de la nave que el jugador entiende, listas para comparar. */
export function cifras(m = P.mods(), b = P.S.build, peso = P.limitePeso()) {
  const k = q => m[q] || 1, mo = PIEZAS[b.motor], al = PIEZAS[b.alas], de = PIEZAS[b.deposito], la = PIEZAS[b.lanzadera], f = (id, n, v, max, txt) => ({ id, n, v, max, txt }), aut = de.litros * k('litros') / (mo.gasto * k('gasto') * (FIS.gasto || 1));
  return [f('techo', 'Llega a', alcanceDe(b, m), cima(), alturaTxt), f('empuje', 'Empuje', mo.empuje * k('empuje'), mo.empuje * 2.6, num), f('sustento', 'Sustentación', al.sup * k('sustento') * 100, al.sup * 260, num), f('autonomia', 'Gas a fondo', aut, de.litros / mo.gasto * 2.6, reloj), f('casco', 'Resistencia', 100 * k('casco'), 300, num), f('arrastre', 'Aire que corta', 100 / k('arrastre'), 250, num), f('turbo', 'Recarga de turbo', 100 * k('turbo'), 280, v => num(v) + '%'), f('fturbo', 'Fuerza de turbo', 100 * k('fturbo'), 260, v => num(v) + '%'), f('dturbo', 'Duración de turbo', 100 * k('dturbo'), 260, v => num(v) + '%'), f('giro', 'Agilidad', 100 * k('giro') * al.giro, 260, num), f('salida', 'Salida', la.v0 * Math.sqrt(k('lanzadera')) * 3.6, la.v0 * 3.6 * 1.7, v => num(v) + ' km/h'), f('iman', 'Alcance del gancho', 100 * k('iman'), 260, v => num(v) + '%'), f('suerte', 'Material extra', 100 * (k('suerte') - 1), 100, v => num(v) + '%'), f('peso', 'Peso admitido', peso, 190, num)];
}
/** Solo lo que cambia entre dos fichas; el alcance va siempre primero si sube. */
export const cambios = (a, b) => a.map((x, i) => ({ ...x, v2: b[i].v })).filter(x => Math.abs(x.v2 - x.v) > (x.id === 'techo' ? 8 : x.v * 0.002 + 0.01));
const MAS = { motor: 'empuje', alas: 'sustento', deposito: 'autonomia', casco: 'casco', turbo: 'turbo', timon: 'giro', rampa: 'salida', chasis: 'peso' };
const masCifras = (k, q) => cifras(P.mods({ k, q }), P.S.build, P.limitePeso() + (k === 'chasis' ? 3 : 0));
export const barra = x => { const a = acota(x.v / x.max * 100, 2, 100), b = acota(x.v2 / x.max * 100, 2, 100), sube = x.v2 > x.v; return `<div class="sube ${x.id === 'techo' ? 'oro' : ''}"><span>${x.n}</span><i><s style="left:${Math.min(a, b)}%;width:${Math.abs(b - a)}%"></s><u style="width:${Math.min(a, b)}%"></u></i><b>${x.txt(x.v)}<em>${sube ? '▸' : '▾'}</em>${x.txt(x.v2)}</b></div>`; };

// ── La torre del cielo: hasta dónde llegas y qué hay un poco más arriba
const pct = y => Math.pow(acota(y / cima(), 0, 1), 0.62) * 100;
export function blancos(desde, hasta) { const v = P.vistos(), o = objetivo(); return LUGARES.filter(l => !l.base || !v[l.id] && !(P.S.bases[P.S.mundo] || []).includes(l.id)).filter(l => !v[l.id] && l.p[1] > desde && l.p[1] <= hasta).sort((a, b) => a.p[1] - b.p[1]).map(l => ({ y: l.p[1], n: l === o ? (DEF ? 'La señal de Inés' : 'La luz dorada') : 'Sin explorar', o: l === o, id: l.id })); }
export function torre(t0, t1 = t0, grande = false) {
  const v = P.vistos(), top = cima(), sitios = LUGARES.filter(l => l.p[1] > 40).map(l => ({ y: l.p[1], l, visto: v[l.id] || (P.S.bases[P.S.mundo] || []).includes(l.id) })), o = objetivo();
  const puntos = sitios.map(s => `<i class="pt ${s.visto ? 'v' : s.y <= t0 ? 'si' : s.y <= t1 ? 'nuevo' : ''} ${s.l === o ? 'o' : ''}" style="bottom:${pct(s.y)}%"></i>`).join('');
  let y = -99; const rot = [...sitios.filter(s => !s.visto && s.y > Math.min(t0, top) * 0.55).sort((a, b) => a.y - b.y)].filter(s => { const p = pct(s.y); if (p - y < (grande ? 6.5 : 9) || p > 93 || Math.abs(p - pct(Math.max(t0, t1))) < 5) return false; y = p; return true; }).slice(0, grande ? 7 : 5);
  const et = rot.map(s => `<small class="${s.y <= t0 ? 'si' : s.y <= t1 ? 'nuevo' : ''}" style="bottom:${pct(s.y)}%">${s.l === o ? (DEF ? 'Baliza' : 'Luz dorada') : '¿?'} <span>${es(km(s.y))} km</span></small>`).join('');
  return `<div class="torre ${DEF ? 'ajena' : ''}" style="--a:${pct(t0)}%;--b:${pct(Math.max(t0, t1))}%"><div class="tubo"><i class="gana"></i><i class="llena"></i>${puntos}</div>${et}<small class="cima ${t1 >= top - 60 ? 'nuevo' : ''}" style="bottom:100%">Espacio</small><b class="aguja" style="bottom:var(--b)">${alturaTxt(Math.max(t0, t1))}</b></div>`;
}

// ── Pestaña
const pips = n => `<span class="pips">${[0, 1, 2].map(g => `<span class="${n >= g * 3 + 3 ? 'ok' : ''}">${[0, 1, 2].map(i => `<i class="${n > g * 3 + i ? 'on' : ''}"></i>`).join('')}</span>`).join('')}${n > 9 ? `<b>+${n - 9}</b>` : ''}</span>`;
export const gemas = (c, S = P.S) => `<span class="mats">${c.map((n, i) => n ? `<span style="--c:${MATERIALES[i].c}" class="${S.mats[i] < n ? 'falta' : ''}" title="${MATERIALES[i].nombre}">${n}</span>` : '').join('')}</span>`;
/** La mejora que más te acerca a algo nuevo, entre las que puedes pagar. */
export function recomienda() { const L = P.asequibles(); if (!L.length) return null; const t = alcanceDe(); let m = null; for (const k of L) { const d = alcanceDe(P.S.build, P.mods({ k, q: P.calidadRapida() })) - t, n = blancos(t, t + Math.max(0, d)).length, v = Math.max(0, d) / 100 + n * 3 - P.nivel(k) * 0.5; if (!m || v > m.v) m = { k, v, d, t: t + Math.max(0, d), n }; } return m; }
let sel = 'motor'; export const elegida = () => sel, elige = k => { sel = k; };
export function pantalla() {
  const p = P.potencia(), h = P.hitoN(P.S.hito), a = P.S.hito ? P.hitoN(P.S.hito - 1).p : 0, rec = recomienda(), sobra = [0, 1, 2].map(i => [0, 1, 2].filter(j => j !== i).sort((x, y) => P.S.mats[y] - P.S.mats[x])[0]);
  return `<div class="poten"><div><b>${p}</b><span>potencia</span></div><div class="pr"><i style="width:${acota((p - a) / Math.max(1, h.p - a) * 100, 3, 100)}%"></i></div><p><b>${h.n}</b> a ${h.p}<br><small>${h.t}</small></p></div>
  <div class="mesa"><div class="fichas">${Object.entries(P.MEJORAS).map(([k, m]) => { const n = P.nivel(k), c = P.costeMejora(k), ok = P.puedePagar(c), ev = P.evoPendiente(k); return `<button class="tj f ${ok ? 'puede' : ''} ${ev ? 'evo' : ''} ${rec && rec.k === k && !ev ? 'rec' : ''}" data-k="mejora:${k}"><span class="ic n${Math.min(3, Math.floor(n / 3))}">${ICONO[k]}</span><span class="tx"><b>${m.nombre}</b>${pips(n)}${ev ? '<em>Elige ventaja</em>' : gemas(c)}</span></button>`; }).join('')}</div><div id="torre"></div></div>
  <div id="detalle"></div>
  <h3>Fundir <small class="gris">tres de lo que te sobra por uno de lo que falta</small></h3><div class="op">${[0, 1, 2].map(i => `<button class="ficha f ${P.S.mats[sobra[i]] < 3 ? 'no' : ''}" data-k="funde:${sobra[i]}-${i}"><span class="mats"><span style="--c:${MATERIALES[sobra[i]].c}">3</span></span> ▸ <span class="mats"><span style="--c:${MATERIALES[i].c}">1</span></span></button>`).join('')}</div>`;
}
/** Rellena la torre y la ficha de la mejora que estás mirando. */
export function detalla(k = sel) {
  sel = k; const d = document.getElementById('detalle'), to = document.getElementById('torre'); if (!d || !to) return; const q = P.calidadRapida(), A = cifras(), B = masCifras(k, q), L = cambios(A, B), n = P.nivel(k), c = P.costeMejora(k), ok = P.puedePagar(c), t0 = A[0].v, t1 = B[0].v, nu = blancos(t0, t1), ev = P.evoPendiente(k), sig = P.EVO[k][(P.S.evo[k] || []).length], fal = sig ? (Math.floor(n / 3) + 1) * 3 : 0;
  to.innerHTML = torre(t0, t1); document.querySelectorAll('.tj').forEach(b => b.classList.toggle('act', b.dataset.k === 'mejora:' + k));
  L.sort((a, b) => (b.id === MAS[k]) - (a.id === MAS[k]) || (b.id === 'techo') - (a.id === 'techo'));
  d.innerHTML = `<div class="ficha2"><div><h2>${P.MEJORAS[k].nombre} <small>nivel ${n} ▸ ${n + 1}</small></h2>${L.slice(0, 3).map(barra).join('')}<p class="nota">${nu.length ? `<b>${nu.length === 1 ? 'Alcanzas un sitio nuevo' : `Alcanzas ${nu.length} sitios nuevos`}.</b> ` : ''}${ev ? 'Tienes una ventaja por elegir.' : sig && n < 9 ? `En el nivel ${fal} cambia de forma: <b>${P.EVO[k][Math.floor(n / 3)][0]}</b>.` : 'Ya tiene su forma final. Sigue sumando.'}</p></div>
  <div class="ac"><button class="btn r f ${ok || ev ? '' : 'no'}" data-k="ya">${E.modo === 'tactil' ? '' : tec('a')} ${ev ? 'Elegir' : 'Mejorar'}</button><button class="btn t f ${ok ? '' : 'no'}" data-k="mano">${tec('x')} Soldar a mano</button><small>${ok ? 'A mano puede rendir hasta un 40% más' : `Te ${faltan(c)}`}</small></div></div>`;
}
const faltan = c => { const L = c.map((n, i) => [Math.max(0, n - P.S.mats[i]), i]).filter(x => x[0]); return (L.length === 1 && L[0][0] === 1 ? 'falta ' : 'faltan ') + L.map(([n, i]) => `${n} de ${MATERIALES[i].nombre.toLowerCase()}`).join(' y '); };

// ── Estreno a pantalla completa
const $ = () => document.getElementById('fiesta');
/** Enseña el resultado: nombre, cifras que suben y la torre creciendo. o: {titulo, sub, A, B, evo, hitos, icono} */
export function estrena(o) {
  const L = cambios(o.A, o.B), t0 = o.A[0].v, t1 = o.B[0].v, nu = blancos(t0, t1), e = $(); L.sort((a, b) => (b.id === o.clave) - (a.id === o.clave) || (b.id === 'techo') - (a.id === 'techo'));
  e.className = 'on' + (o.evo ? ' evo' : ''); e.innerHTML = `<div class="izq">${o.icono ? `<span class="ic n${o.esc || 0}">${o.icono}</span>` : ''}<h1>${esc(o.titulo)}</h1><p class="sb">${esc(o.sub || '')}</p><div class="nums">${L.slice(0, 4).map((x, i) => `<div class="nm ${x.id === 'techo' ? 'oro' : ''}" style="--i:${i}"><span>${x.n}</span><b data-a="${x.v}" data-b="${x.v2}" data-i="${i}">${x.txt(x.v)}</b><em>${x.v2 > x.v ? '+' : ''}${Math.round((x.v2 / x.v - 1) * 100) || (x.v2 > x.v ? 1 : 0)}%</em></div>`).join('')}</div>${nu.length ? `<div class="nuevos"><b>Ahora alcanzas</b>${nu.slice(0, 3).map((n, i) => `<span class="${n.o ? 'o' : ''}" style="--i:${i}">${n.n}, a ${es(km(n.y))} km</span>`).join('')}</div>` : ''}${(o.hitos || []).slice(-2).map((h, i) => `<div class="premio" style="--i:${i}"><div><b>${h.n}</b>Potencia ${h.p}. ${h.t}</div></div>`).join('')}</div><div class="der">${torre(t0, t0, true)}</div><small class="seguir">${E.modo === 'tactil' ? 'Toca para seguir' : tec('a') + ' seguir'}</small>`;
  const tr = e.querySelector('.torre'), T0 = performance.now(), B = [...e.querySelectorAll('[data-a]')]; requestAnimationFrame(() => requestAnimationFrame(() => { if (!tr.isConnected) return; tr.style.setProperty('--b', pct(t1) + '%'); tr.style.setProperty('--a', pct(t1) + '%'); }));
  const cuenta = () => { if (!tr.isConnected) return; const s = performance.now() - T0; let sigue = false; for (const b of B) { const i = +b.dataset.i, u = acota((s - 120 - i * 130) / 620, 0, 1), k = 1 - (1 - u) ** 3; b.textContent = L[i].txt(+b.dataset.a + (b.dataset.b - b.dataset.a) * k); if (u < 1) sigue = true; } const k = acota((s - 200) / 900, 0, 1); tr.querySelector('.aguja').textContent = alturaTxt(t0 + (t1 - t0) * k); if (k >= 1) tr.querySelectorAll('.pt:not(.v):not(.si)').forEach(p => { if (parseFloat(p.style.bottom) <= pct(t1)) p.classList.add('nuevo'); }); if (sigue || k < 1) requestAnimationFrame(cuenta); }; cuenta();
  return nu.length;
}
export const guardaFiesta = () => { const e = $(); e.className = ''; e.innerHTML = ''; };
export { MAS as CLAVE_DE, pesoDe };
