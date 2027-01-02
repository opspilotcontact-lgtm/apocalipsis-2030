// Juega solo en Chromium sin GPU: avanza la simulación a mano y guarda capturas. node pruebas/partida.cjs [carpeta] [guion]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), out = process.argv[2] || '/tmp/ultimo-cielo'; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: +(process.env.ESCALA || 1) }); let fallos = 0;
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { const t = m.text(); if (/GPU stall|AudioContext|GL Driver/.test(t)) return; fallos++; console.log(m.type(), t.slice(0, 900)); } }); p.on('pageerror', e => { fallos++; console.log('ERR', (e.stack || e.message).slice(0, 900)); });
  await p.goto(process.env.URL || 'http://localhost:8740/'); await p.waitForFunction('window.juego && window.juego.G.estado === "titulo"', { timeout: 90000 }); await p.evaluate(() => juego.manual(true));
  const t = { p, fallos: () => fallos,
    pasa: (s, f) => p.evaluate(([s, f]) => { const fn = f ? eval(f) : null, d = 1 / 40; for (let i = 0; i < s * 40; i++) { if (fn && fn(i / 40)) break; juego.paso(d); } return { e: juego.G.estado, t: juego.G.V?.t, p: juego.G.n.p.toArray().map(Math.round), v: Math.round(juego.G.n.v.length()), casco: Math.round(juego.G.n.casco), turbo: +juego.G.n.turbo.toFixed(2), l: Math.round(juego.G.n.litros) }; }, [s, f ? `(${f})` : null]),
    foto: async n => { await p.evaluate(() => juego.pinta()); await p.screenshot({ path: path.join(out, n + '.png'), timeout: 120000 }); console.log('foto', n); },
    tecla: async (k, s = 0.1) => { await p.keyboard.down(k); await t.pasa(s); await p.keyboard.up(k); await t.pasa(0.05); }, log: (...a) => console.log(...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))) };
  try { await require(path.resolve(process.argv[3] || path.join(__dirname, 'guion1.cjs')))(t); } catch (e) { fallos++; console.log('GUION', e.stack.slice(0, 1200)); }
  console.log(fallos ? `FALLOS ${fallos}` : 'TODO BIEN'); await b.close(); process.exit(fallos ? 1 : 0);
})();
