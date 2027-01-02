// Manos para posarse: va a la entrada, sigue la senda, hace el recogido y frena en la pista. Solo usa los mandos.
module.exports = async p => {
  await p.evaluate(() => { const J = juego, { G } = J, V3 = G.n.p.constructor, f = new V3(), q = (v, a = 1) => Math.max(-a, Math.min(a, v)), ang = (x, z) => { const a = Math.atan2(-x, -z) - Math.atan2(-f.x, -f.z); return Math.atan2(Math.sin(a), Math.cos(a)); };
    /** Devuelve true si está llevando él la nave. bien: 0 a 1, cómo de fino lo hace. */
    J.posa = (E, l, bien = 1) => { const n = G.n, V = G.V, pl = J.plaza(l), o = V.pos, s = n.v.length(), dx = pl.x - n.p.x, dz = pl.z - n.p.z, D = Math.hypot(dx, dz), k = o || V.senda; f.set(0, 0, -1).applyQuaternion(n.q);
      if (!o) { if (!V.cerca || V.cerca !== l || D > 400) return false; const R = Math.hypot(f.x, f.z) || 1; const baja0 = n.p.y < pl.y + 4 && D < 170 ? -1 : 1; E.x = q(-ang(dx * baja0, dz * baja0) * 2); E.y = q((Math.atan2(pl.y + 26 - n.p.y, Math.max(D, 60)) - Math.asin(q(f.y))) * 2.6); const bajo = n.p.y < pl.y + 4; E.freno = bajo && s < 60 ? 0 : 1; E.gas = bajo && s < 50 ? 1 : 0; if (bajo && s < 60) E.y = q((0.45 - Math.asin(q(f.y))) * 2.6); void R; return true; }
      const a = -(dx * k.ex + dz * k.ez), L = dx * k.ez - dz * k.ex; E.gas = E.freno = 0; // a: metros por la senda; L: metros a un lado
      if (o.rueda) { const falta = f.x * dx + f.z * dz; E.x = D > 4 && s > 3 && falta > 0 ? q(-ang(dx, dz) * 1.5, 0.7) : 0; if (falta < s * s / 52 + 1) E.freno = 1; else if (s < 5) E.gas = 0.4; return true; }
      if (a < -4 && o.alto > 1.5 || a < 60 && Math.abs(L) > 8 + a * 0.3 || a < 130 && Math.abs(L) > 60) o.vuelta = true;
      if (o.vuelta) { const gx = pl.x + k.ex * 190 - n.p.x, gz = pl.z + k.ez * 190 - n.p.z, al = pl.y + 42 - n.p.y; if (a > 90 && Math.hypot(gx, gz) < 45 || a > 120 && Math.abs(L) < 25) o.vuelta = false; E.x = q(-ang(gx, gz) * 2); E.y = q(al * 0.08 + 0.1); E.gas = s < 34 ? 0.9 : 0; E.freno = s > 40 ? 0.6 : 0; return true; }
      const m = Math.max(-8, a - 32), tx = pl.x + k.ex * m - n.p.x, tz = pl.z + k.ez * m - n.p.z; E.x = q(-ang(tx, tz) * 2.4); const alt = pl.y + 2 + Math.max(0, a - 7) * 0.155, e = alt - n.p.y, vy = -s * 0.155 + e * 0.5; E.y = o.alto < 2.4 ? 0.36 * bien : q(0.1 + (vy - n.v.y) * 0.34, 0.95); const vm = a > 110 ? 26 : 18; if (s > vm + 1) E.freno = q((s - vm) / 5); if (s < vm - 1) E.gas = q((vm - s) / 5); return true; };
  });
};
