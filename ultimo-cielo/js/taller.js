// El taller: todo lo que se hace entre vuelo y vuelo. Pestañas que se recorren con L1 y R1.
import * as P from './partida.js';
import { PIEZAS, RANURAS, PINTURAS, pesoDe } from './piezas.js';
import { techo, km, FIS, TECHO } from './vuelo.js';
import { MATERIALES, DEF, rampas } from './mundo.js';
import { LUGARES, TIERRA } from './lugares.js';
import { destinos, EFECTOS, RAREZA, RAREZAS, SUCESOS, resumen } from './planetas.js';
import { pinturaAzar } from './nave.js';
import { CONSEJOS, BALIZAS } from './historia.js';
import { panel, tec, aviso, esc } from './ui.js';
import { OPC, E } from './entrada.js';
import { VOL, volumen, son } from './sonido.js';

const PEST = [['nave', 'Nave'], ['mejoras', 'Mejoras'], ['reliquias', 'Reliquias'], ['encargos', 'Encargos'], ['estrellas', 'Estrellas'], ['cuaderno', 'Cuaderno'], ['opciones', 'Opciones']];
let act = 'nave', J = null, mirada = null;
export const mats = (m = P.S.mats, coste) => `<span class="mats">${m.map((n, i) => coste && !coste[i] ? '' : `<span style="--c:${MATERIALES[i].c}" title="${MATERIALES[i].nombre}"${coste ? ` class="${P.S.mats[i] < coste[i] ? 'falta' : ''}"` : ''}>${coste ? coste[i] : n}</span>`).join('')}</span>`;
const num = n => Math.round(n).toLocaleString('es-ES');
export const pinturaDe = () => { const m = /^m(\d+)$/.exec(P.S.pintura); return m ? pinturaAzar(+m[1]) : PINTURAS[P.S.pintura]; };

/** api: {lanza, refresca(nave), cambiaBase(id), viaja(id), suelda(k), titulo, calidad(n)} */
export function abreTaller(api, pest) { J = api; if (pest) act = pest; if (act === 'estrellas' && !P.S.luna) act = 'nave'; pinta(); }
const mueve = d => { const L = PEST.filter(p => p[0] !== 'estrellas' || P.S.luna), i = L.findIndex(p => p[0] === act); act = L[(i + d + L.length) % L.length][0]; mirada = null; son.mueve(); pinta(); };
function pinta(mantiene = false) {
  const S = P.S, r = P.rango(), base = LUGARES.find(l => l.id === S.base), bases = (S.bases[S.mundo] || []).map(id => LUGARES.find(l => l.id === id)).filter(Boolean);
  const lista = S.encargos.filter(e => !e.hecho).length;
  panel(`<div class="placa"><h2>${esc(base.nombre)}</h2><p>${DEF ? esc(DEF.nombre) + ', ' + esc(DEF.tipo.toLowerCase()) : 'La Tierra'}</p>${mats()}<p>${P.nombreRango(r)}</p></div>
  <div class="lado">${bases.length > 1 ? `<button class="btn f" data-k="base">${tec('x')} Salir desde otra base</button>` : ''}<button class="btn r f" data-k="lanza" style="font-size:1.35em">${tec('y')} A la rampa</button></div>
  <div class="taller"><div class="pest">${tec('l1')}${PEST.filter(p => p[0] !== 'estrellas' || S.luna).map(p => `<button data-p="${p[0]}" class="${p[0] === act ? 'act' : ''}">${p[1]}${p[0] === 'encargos' && lista ? ' ' + lista : ''}</button>`).join('')}${tec('r1')}</div>
  <div class="hoja"><div class="cuerpo">${PANTALLA[act]()}</div></div></div>`, {
    mantiene, acciones: { ...ACC, lanza: () => intenta(), base: () => { const i = bases.findIndex(b => b.id === S.base); J.cambiaBase(bases[(i + 1) % bases.length].id); pinta(true); } },
    teclas: { l1: () => mueve(-1), r1: () => mueve(1), y: () => intenta(), x: () => bases.length > 1 && ACC_BASE(bases) }, mover: el => alMirar(el), foco: '.cuerpo .f',
  });
  document.querySelectorAll('.pest [data-p]').forEach(b => b.addEventListener('click', () => { act = b.dataset.p; mirada = null; son.mueve(); pinta(); }));
}
const ACC_BASE = bases => { const i = bases.findIndex(b => b.id === P.S.base); J.cambiaBase(bases[(i + 1) % bases.length].id); son.ok(); pinta(true); };
function intenta() { if (!P.cabe()) { son.no(); aviso(`Pesa ${pesoDe(P.S.build)} y la rampa aguanta ${P.limitePeso()}. Quita algo.`, '#f0532d'); return; } son.ok(); J.lanza(); }
let memo = {}; const techoDe = b => { const k = JSON.stringify([b, P.S.nivel, P.S.puestas, P.S.mundo, P.S.base]); return memo[k] ?? (memo[k] = techo(b, rampas[P.S.base] ? rampas[P.S.base].base.y : 130, P.mods())); };
function datos(b) { // comparación en vivo
  const m = P.mods(), mo = PIEZAS[b.motor], al = PIEZAS[b.alas], de = PIEZAS[b.deposito], peso = pesoDe(b), lim = P.limitePeso(), t = techoDe(b), top = FIS.tierra ? TECHO : FIS.techo, f = (n, v, max, txt, c = '') => `<div class="dato"><span>${n}</span><i style="--v:${Math.min(100, v / max * 100)}%;${c ? `--c:${c}` : ''}"></i><b>${txt}</b></div>`;
  return f('Peso', peso, lim, `${peso} / ${lim}`, peso > lim ? '#c93c1b' : '') + f('Empuje', mo.empuje * (m.empuje || 1), 2200, num(mo.empuje * (m.empuje || 1))) + f('Sustentación', al.sup * (m.sustento || 1), 3, (al.sup * (m.sustento || 1)).toFixed(2).replace('.', ',')) + f('Depósito', de.litros * (m.litros || 1), 380, num(de.litros * (m.litros || 1)) + ' l') + f('Llega a', t, top, t >= top - 60 ? 'espacio' : km(t).toFixed(0) + ' km', '#f0b64a');
}
function alMirar(el) { const [q, r, id] = (el.dataset.k || '').split(':'); if (q !== 'pieza') return; mirada = { r, id }; const d = document.getElementById('ficha'); if (d) d.innerHTML = fichaDe(r, id); }
const fichaDe = (r, id) => { const p = PIEZAS[id], b = { ...P.S.build, [r]: id }; return `<div class="desc"><b>${p.nombre}</b>, peso ${p.peso}. ${p.texto}</div>${datos(b)}`; };
const PANTALLA = {
  nave() { const S = P.S, v = mirada || { r: 'motor', id: S.build.motor }; return `${RANURAS.map(r => { const L = Object.keys(PIEZAS).filter(id => PIEZAS[id].ranura === r.id && (S.piezas.includes(id) || id === 'nada')); return `<div class="ranura"><span>${r.nombre}</span><div class="op">${L.map(id => `<button class="ficha f ${S.build[r.id] === id ? 'act' : ''}" data-k="pieza:${r.id}:${id}">${PIEZAS[id].nombre}</button>`).join('')}</div></div>`; }).join('')}
    <div id="ficha">${fichaDe(v.r, v.id)}</div><h3>Pintura</h3><div class="op">${[...S.pinturas, ...S.mezclas.map(n => 'm' + n)].map(id => { const q = id[0] === 'm' ? pinturaAzar(+id.slice(1)) : PINTURAS[id]; return `<button class="ficha f ${S.pintura === id ? 'act' : ''}" data-k="pinta:${id}" aria-label="${q.nombre}"><span class="muestra"><i style="background:${q.a}"></i><i style="background:${q.b}"></i><i style="background:${q.c}"></i></span></button>`; }).join('')}<button class="ficha f ${S.mats[2] < 3 ? 'no' : ''}" data-k="mezcla">Mezclar una nueva ${mats(S.mats, [0, 0, 3])}</button></div>`; },
  mejoras() { return `<p class="gris">Suelda tú cada mejora. Cuanto más fina la soldadura, más aporta.</p><h3></h3>${Object.entries(P.MEJORAS).map(([k, m]) => { const c = P.costeMejora(k), n = P.nivel(k); return `<button class="linea f ${P.puedePagar(c) ? '' : 'no'}" data-k="suelda:${k}"><span><b>${m.nombre}</b> nivel ${n}<small>${m.da} ${k === 'chasis' ? `+${n * 3}` : `+${Math.round(P.valorMejora(k) * 100)}%`}</small></span>${mats(P.S.mats, c)}</button>`; }).join('')}`; },
  reliquias() { const S = P.S; if (!S.reliquias.length) return '<h2>Aún no tienes reliquias</h2><p>Son objetos raros que dan pequeñas ventajas. Aparecen al terminar encargos, al subir de rango y, sobre todo, en otros mundos.</p>'; return `<p class="gris">Caben tres a bordo. Llevas ${S.puestas.length}.</p><h3></h3>${S.reliquias.slice().sort((a, b) => S.puestas.includes(b.id) - S.puestas.includes(a.id) || b.valor - a.valor).map(r => `<button class="linea f ${S.puestas.includes(r.id) ? 'act' : ''}" data-k="reliquia:${r.id}"><span><b>${r.nombre}</b><small>${RAREZA[r.rareza]}, mejora ${EFECTOS[r.efecto][1]}</small></span><b>${P.describe(r)}</b></button>`).join('')}`; },
  encargos() { return `<p class="gris">Tres encargos a la vez. Se cobran en cuanto los cumples, en pleno vuelo.</p><h3></h3>${P.S.encargos.map(e => `<button class="linea f" data-k="cambia:${e.id}"><span><b>${esc(e.txt)}</b><small>${esc(e.quien)}. Pulsa para cambiarlo por otro.</small></span>${mats(P.S.mats, e.paga).replace(/class="falta"/g, '')}</button>`).join('')}`; },
  estrellas() { const S = P.S; let h = `<p class="gris">${S.fin ? 'La ruta está encendida. Más allá no hay nada dibujado, y no se acaba.' : `Enciende una baliza en cada distancia para llegar a la siguiente. Llevas ${Math.min(12, S.dist)} de 12.`}</p><h3></h3>${S.mundo !== 'tierra' ? '<button class="linea f" data-k="viaja:tierra"><span><b>Volver a la Tierra</b><small>Bruno pregunta si vienes a cenar.</small></span></button>' : ''}`;
    for (let d = S.dist + 1; d >= 1 && d > S.dist - 5; d--) h += `<h3>Distancia ${d}${d <= S.dist ? ', baliza encendida' : ''}</h3>` + destinos(S.universo, d).map(R => `<button class="linea f ${S.mundo === R.id ? 'act' : ''}" data-k="viaja:${R.id}"><span class="dest"><i class="bola" style="background:radial-gradient(circle at 32% 30%,hsl(${R.tono * 360} 70% 78%),hsl(${R.tono * 360} 55% 50%) 55%,hsl(${R.tono * 360 + 40} 50% 24%))"></i><span><b>${esc(R.nombre)}</b><small>${R.tipo}. ${R.cieloTxt}${R.rareza ? '. ' + RAREZAS[R.rareza] : ''}</small></span><small>${S.mundo === R.id ? 'Estás aquí' : S.visitas[R.id] ? `${S.visitas[R.id]} ${S.visitas[R.id] === 1 ? 'visita' : 'visitas'}` : 'Sin pisar'}<br>${(R.g / 12).toFixed(1).replace('.', ',')} g</small></span></button>`).join(''); return h; },
  cuaderno() { const S = P.S, r = P.rango(), a = P.umbral(r), b = P.umbral(r + 1), cart = [...TIERRA.filter(l => l.carta && S.cartas.includes(l.id)).map(l => [l.nombre, l.carta]), ...S.cartas.filter(c => typeof c === 'object').map(c => [c.n, c.t])], f = J.album(); return `<h2>${P.nombreRango(r)}</h2><div class="rango"><i style="width:${(S.xp - a) / (b - a) * 100}%"></i></div><p class="gris">${num(S.xp)} de asombro. Siguiente rango en ${num(b - S.xp)}.</p>
    <div class="cifras"><div><b>${S.stats.max ? J.km(S.stats.max) : 0}</b>km, récord</div><div><b>${S.vuelos}</b>vuelos</div><div><b>${num(S.stats.dist / 1000)}</b>km volados</div><div><b>${Object.keys(S.visitas).length + 1}</b>mundos</div></div>
    ${f.length ? `<h3>Álbum</h3><div class="album">${f.slice().reverse().map((p, i) => `<figure class="f" data-k="foto:${i}" style="--g:${(i * 7 % 5 - 2) * 0.6}deg"><img src="${p.i}" alt="${esc(p.n)}"><figcaption>${esc(p.n)}</figcaption></figure>`).join('')}</div>` : '<h3>Álbum</h3><p class="gris">Haz fotos en vuelo y las pegaré aquí.</p>'}
    ${S.dist ? `<h3>La conversación</h3>${BALIZAS.slice(0, Math.min(12, S.dist)).map(x => `<div class="carta f" data-k="nada">${esc(x.t)}</div>`).join('')}` : ''}<h3>Cartas de Inés</h3>${cart.length ? cart.reverse().map(c => `<div class="carta f" data-k="nada"><b>${esc(c[0])}</b>${esc(c[1])}</div>`).join('') : '<p class="gris">Todavía ninguna. Dejó la primera en el faro.</p>'}<h3>Apunte</h3><p>${CONSEJOS[S.vuelos % CONSEJOS.length]}</p>`; },
  opciones: () => opcionesHtml() + `<h3>Partida</h3><button class="linea f" data-k="titulo"><span><b>Volver al título</b><small>La partida se guarda sola.</small></span></button>`,
};
const nivelTxt = v => v <= 0 ? 'No' : Math.round(v * 100) + '%';
export const opcionesHtml = () => { const o = P.S.opc; return [['giro', 'Volar con el giroscopio', OPC.giro ? 'Sí' : 'No', E.hayGiro ? 'Inclina la consola para afinar la dirección y las fotos.' : 'Ahora no llega señal de giroscopio. Con el lanzador de la Deck sí.'], ['sensGiro', 'Sensibilidad del giroscopio', OPC.sensGiro.toFixed(1).replace('.', ',')], ['sens', 'Sensibilidad del pad y el ratón', OPC.sens.toFixed(1).replace('.', ',')], ['invertir', 'Empujar el stick', OPC.invertir ? 'Sube' : 'Baja'], ['vibra', 'Vibración', OPC.vibra ? 'Sí' : 'No'], ['calidad', 'Calidad de la pintura', ['Automática', 'Ligera', 'Media', 'Completa'][o.calidad || 0], 'La automática baja el detalle si el juego va justo.'], ['general', 'Volumen', nivelTxt(VOL.general)], ['musica', 'Música', nivelTxt(VOL.musica)], ['efectos', 'Efectos', nivelTxt(VOL.efectos)]].map(([k, n, v, t]) => `<button class="linea f" data-k="opc:${k}"><span><b>${n}</b>${t ? `<small>${t}</small>` : ''}</span><b>${v}</b></button>`).join(''); };
export function aplicaOpc() { const o = P.S.opc; for (const k of ['giro', 'sensGiro', 'sens', 'invertir', 'vibra']) if (o[k] !== undefined) OPC[k] = o[k]; for (const k of ['general', 'musica', 'efectos']) if (o[k] !== undefined) VOL[k] = o[k]; volumen(); }
export function cambiaOpc(k, calidad) { const o = P.S.opc, paso = (v, a, b, s) => { v = Math.round((v + s) * 10) / 10; return v > b + 0.01 ? a : v; }; if (k === 'giro' || k === 'vibra' || k === 'invertir') o[k] = !OPC[k]; else if (k === 'sens' || k === 'sensGiro') o[k] = paso(OPC[k], 0.4, 2.4, 0.2); else if (k === 'calidad') { o.calidad = ((o.calidad || 0) + 1) % 4; calidad(o.calidad); } else o[k] = paso(VOL[k], 0, 1, 0.2); aplicaOpc(); son.ok(); P.guarda(); }
const ACC = {
  pieza(a) { const [r, id] = a.split(':'); P.S.build[r] = id; son.carraca(); mirada = { r, id }; J.refresca(); P.guarda(); pinta(true); },
  pinta(id) { P.S.pintura = id; son.ok(); J.refresca(); P.guarda(); pinta(true); },
  mezcla() { if (P.S.mats[2] < 3) { son.no(); aviso('Hacen falta 3 de luz fósil', '#d79bff'); return; } P.S.mats[2] -= 3; const n = 1 + Math.floor(Math.random() * 999999); P.S.mezclas.push(n); if (P.S.mezclas.length > 12) P.S.mezclas.shift(); P.S.pintura = 'm' + n; son.nivel(); J.refresca(); P.guarda(); pinta(true); },
  async suelda(k) { if (!P.puedePagar(P.costeMejora(k))) { son.no(); aviso('Te faltan materiales. Están por todo el cielo.', '#f0532d'); return; } await J.suelda(k); pinta(true); },
  reliquia(id) { if (P.alternaReliquia(id)) { son.ok(); P.guarda(); pinta(true); } else { son.no(); aviso('Ya llevas tres. Quita una antes.', '#f0532d'); } },
  cambia(id) { P.cambiaEncargo(id, J.ctxEncargo()); son.ok(); P.guarda(); pinta(true); },
  viaja(id) { if (id === P.S.mundo) { son.no(); return; } if (!P.cabe()) return intenta(); son.ok(); J.viaja(id); },
  opc(k) { cambiaOpc(k, J.calidad); pinta(true); }, titulo: () => J.titulo(), nada() {}, foto() {},
};
