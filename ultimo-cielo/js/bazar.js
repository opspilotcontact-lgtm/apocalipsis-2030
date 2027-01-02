// El Bazar: la tienda que va en dirigible.
import * as P from './partida.js';
import { G, ganaMat, premia } from './salida.js';
import { PINTURAS } from './piezas.js';
import { MATERIALES } from './mundo.js';
import { mapaTesoro } from './vida.js';
import { panel, aviso, tec } from './ui.js';
import { gemas } from './mejoras.js';
import { son } from './sonido.js';
import { vibra } from './entrada.js';

/** Abre el mostrador; `cierra` devuelve al vuelo. */
export function abreBazar(cierra) {
  const S = P.S, V = G.V, n = G.n, rebaja = S.hito > 1, c = k => Math.max(1, Math.round(k * (rebaja ? 0.7 : 1))), v = V.compras || (V.compras = { cambio: 0, caja: 0 }), caro = [0, 1, 2].sort((a, b) => S.mats[b] - S.mats[a])[0], raro = [0, 1, 2].sort((a, b) => S.mats[a] - S.mats[b])[0], en = (i, k) => [0, 1, 2].map(j => j === i ? k : 0), lleno = n.casco > 99 && n.litros > n.b.deposito.litros * 0.97;
  const L = [
    { k: 'taller', t: 'Puesta a punto', d: 'Depósito, casco y turbo, al máximo.', p: en(0, c(3)), no: lleno && n.turbo > 0.97 ? 'Ya vas al completo' : '', f: () => { n.litros = n.b.deposito.litros; n.casco = 100; n.turbo = 1; } },
    { k: 'cambio', t: `3 de ${MATERIALES[raro].nombre.toLowerCase()}`, d: `Es lo que menos tienes. Quedan ${3 - v.cambio} lotes.`, p: en(caro === raro ? (raro + 1) % 3 : caro, c(5)), no: v.cambio > 2 ? 'Agotado por hoy' : '', f: () => { v.cambio++; ganaMat(raro, 3); } },
    { k: 'caja', t: 'Caja sin etiqueta', d: 'Una reliquia, una pintura o un buen puñado de material.', p: [c(7), c(5), c(4)], no: v.caja ? 'Solo una por visita' : '', f: () => { v.caja = 1; const pin = Object.keys(PINTURAS).filter(x => !S.pinturas.includes(x)), q = Math.random(); let r; if (q < 0.34 && pin.length) r = premia({ pintura: pin[Math.floor(Math.random() * pin.length)] }); else if (q < 0.72) r = premia({ reliquia: S.universo + S.vuelos * 53 + 7 }); else { const i = Math.floor(Math.random() * 3); r = premia({ mat: [i, 22] }); } son.mejora(5, true); abierta = r; } },
    { k: 'mapa', t: 'Mapa del tesoro', d: 'Tres marcas en este cielo y un cofre en la última.', p: [0, c(4), c(5)], no: S.tesoro ? 'Ya llevas uno' : '', f: () => mapaTesoro() },
  ];
  let abierta = null; S.sucesos.bazar = S.sucesos.bazar || 1;
  const pinta = k => panel(`<div class="medio"><div class="hoja peq bazar"><div class="fila" style="justify-content:space-between"><h2>El Bazar</h2>${gemas(S.mats)}</div><p class="gris">${rebaja ? 'Cliente de la casa: todo un 30% más barato.' : 'Compro, vendo y no pregunto.'}</p>${abierta ? `<div class="premio"><div><b>${abierta.titulo}</b>${abierta.texto || 'De la caja sin etiqueta.'}</div></div>` : ''}<div class="col">${L.map(o => `<button class="linea f ${o.no || !P.puedePagar(o.p) ? 'no' : ''}" data-k="compra:${o.k}"><span><b>${o.t}</b><small>${o.no || o.d}</small></span>${o.no ? '' : gemas(o.p)}</button>`).join('')}<button class="btn t f" data-k="ya">${tec('b')} Seguir volando</button></div></div></div>`, { mantiene: k, atras: cierra, acciones: { ya: cierra, compra: k => { const o = L.find(x => x.k === k); if (o.no) { son.no(); aviso(o.no); return; } if (!P.puedePagar(o.p)) { son.no(); aviso('No te llega', '#f0532d'); return; } o.p.forEach((x, i) => S.mats[i] -= x); o.f(); son.monedas(); vibra(0.2, 0.5, 90); P.guarda(); const q = abierta; abreBazar(cierra, q); } } });
  if (arguments[1]) abierta = arguments[1]; pinta(!!arguments[1]);
}
