// Gana los siete minijuegos con una Steam Deck simulada (window.deckHid): pads, sticks, giroscopio, gatillos.
module.exports = async t => { const { p } = t;
  await p.evaluate(() => { document.querySelector('[data-k=nueva]').click(); juego.auto = false; });
  await p.evaluate(async () => {
    const S = { b: {}, lx: 0, ly: 0, rx: 0, ry: 0, lt: 0, rt: 0, pi: false, pd: false, pix: 0, piy: 0, pdx: 0, pdy: 0, gx: 0, gy: 0, gz: 0, ax: 0, ay: 0, az: 0.55 }; window.HID = S; const limpia = () => { S.b = {}; S.lx = S.ly = S.rx = S.ry = S.lt = S.rt = S.pix = S.piy = S.pdx = S.pdy = S.gx = S.gy = S.gz = S.ax = 0; S.pi = S.pd = false; };
    window.RES = []; const lim = (v, m = 1) => Math.max(-m, Math.min(m, v)); let a = 0;
    const BOT = {
      tornillos(M, tt) { a -= 0.28; S.pi = S.pd = true; S.pix = S.pdx = Math.cos(a) * 0.8; S.piy = S.pdy = Math.sin(a) * 0.8; S.rt = M.ver.at ? 1 : 0; },
      radio(M) { const v = M.ver; S.pi = S.pd = true; BOT.i = (BOT.i || 0) + lim((v.ob[0] - v.v[0]) * 9, 0.3); BOT.d = (BOT.d || 0) + lim((v.ob[1] - v.v[1]) * 9, 0.3); S.pix = Math.cos(BOT.i) * 0.8; S.piy = Math.sin(BOT.i) * 0.8; S.pdx = Math.cos(BOT.d) * 0.8; S.pdy = Math.sin(BOT.d) * 0.8; S.ax = -v.ob[2] / 1.4; },
      clave(M, tt) { const u = tt - 3.4; S.b = {}; if (u < 0) return; const k = Math.floor(u / 0.5); S.b.a = k < 3 ? u % 0.5 < 0.15 : u < 2.3; },
      soldar(M) { const v = M.ver; S.rt = v.cerca ? 1 : 0; S.gy = -lim(v.ex * 0.06, 3); S.gx = -lim(v.ey * 0.06, 3); },
      eco(M, tt) { const v = M.ver; S.b = {}; if (v.sig >= 0 && Math.floor(tt * 8) % 2) S.b['abxy'[v.sig]] = true; },
      estrella(M) { const v = M.ver; S.pd = true; const q = BOT.q = (BOT.q || 0) + 1; if (q % 12 === 0) { S.pd = false; S.pdx = S.pdy = 0; return; } S.pdx = lim(S.pdx + lim(v.ex * 0.002, 0.12)); S.pdy = lim(S.pdy + lim(v.ey * 0.002, 0.12)); },
      salto(M) { const v = M.ver; S.lx = lim(v.ex / 40); S.ly = lim(v.ey / 40); } };
    window.BOT = BOT; window.limpia = limpia; });
  for (const tipo of ['tornillos', 'radio', 'clave', 'soldar', 'eco', 'estrella', 'salto']) for (const sem of [77, 5]) { const r = await p.evaluate(([tipo, sem]) => { limpia(); juego.cierra(); let r = null; const op = { sem, dif: 2, dist: 4, dura: 12, nave: { a: '#e4502f', b: '#fff4e0' } }; juego.juega(tipo, op).then(x => r = x); window.Rr = () => r; let T = 0; const d = 1 / 60; while (T < 60 && juego.hayMini()) { const M = juego.minijuego(); if (!M.fin) BOT[tipo](M, T); juego.recibe(HID); juego.paso(d); T += d; } return Math.round(T * 10) / 10; }, [tipo, sem]); await p.waitForTimeout(10); const q = await p.evaluate(() => Rr()); t.log(tipo, sem, r + 's', q); if (!q || !q.ok) throw Error('no se gana ' + tipo); } };
