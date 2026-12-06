import { puzzles } from 'cubing/puzzles';
import { Alg } from 'cubing/alg';
const kp = await puzzles['3x3x3'].kpuzzle();
const src = (await import('node:fs')).readFileSync('src/data/3x3.ts', 'utf8');
const grab = name => { const m = src.match(new RegExp('const ' + name + '[^=]*= \\[([\\s\\S]*?)\\n\\]')); return [...m[1].matchAll(/\['([^']*)', "([^"]*)"\]/g)].map(x => ({ name: x[1], alg: x[2] })); };
const tr = a => { const d = kp.algToTransformation(a).transformationData; return { ep: d.EDGES.permutation, eo: d.EDGES.orientationDelta, cp: d.CORNERS.permutation, co: d.CORNERS.orientationDelta, ce: d.CENTERS.permutation }; };
const comp = (a, b) => ({ ep: b.ep.map(j => a.ep[j]), eo: b.ep.map((j, i) => (a.eo[j] + b.eo[i]) % 2), cp: b.cp.map(j => a.cp[j]), co: b.cp.map((j, i) => (a.co[j] + b.co[i]) % 3), ce: b.ce.map(j => a.ce[j]) });
const inv = a => new Alg(a).invert().toString();
const rots = ['', 'y', "y'", 'y2', 'x', "x'", 'x2', 'z', "z'", 'z2'];
function norm(alg) { // append rotation so centers identity
  for (const r of rots) { const t = tr(alg + ' ' + r); if (t.ce.every((c, i) => c === i)) return t; }
  return null;
}
const nonLL = s => { for (const i of [4,5,6,7,8,9,10,11]) if (s.ep[i] !== i || s.eo[i] !== 0) return false; for (const i of [4,5,6,7]) if (s.cp[i] !== i || s.co[i] !== 0) return false; return true; };
let bad = 0;
const check = (label, rows, fn) => { for (const r of rows) { try { const s = norm(r.alg); if (!s) { console.log(label, r.name, 'NO-NORM'); bad++; continue; } if (!fn(s)) { console.log(label, r.name, 'FAIL', r.alg); bad++; } } catch (e) { console.log(label, r.name, 'ERR', e.message); bad++; } } };
const OLL = grab('OLL_ROWS'), PLL = grab('PLL_ROWS');
check('OLL', OLL, nonLL);
check('PLL', PLL, s => nonLL(s) && s.eo.every(x => x === 0) && s.co.every(x => x === 0));
for (const n of ['BASIC_OLL_CROSS', 'BASIC_OCLL', 'BASIC_F2L']) check(n, grab(n), nonLL);
check('BASIC_PLL', grab('BASIC_PLL'), s => nonLL(s) && s.eo.every(x => x === 0) && s.co.every(x => x === 0));
// OLL distinctness by orientation pattern of case (inverse alg)
const U = [tr(''), tr('U'), tr('U2'), tr("U'")];
const oriPat = s => s.eo.slice(0, 4).join('') + '|' + s.co.slice(0, 4).join('');
const pats = new Map();
for (const r of OLL) { const s = norm(inv(r.alg)); if (!s) continue; let best = null; for (const u of U) { const t = comp(u, s); const p = oriPat(t); if (best === null || p < best) best = p; } if (pats.has(best)) console.log('OLL duplicate pattern', r.name, pats.get(best)); else pats.set(best, r.name); }
console.log('OLL distinct classes', pats.size, '/57');
console.log("rows", OLL.length, PLL.length, PLL.map(r=>r.name).join(","));
const pl = new Map();
for (const r of PLL) { const s = norm(r.alg); let best = null; for (const a of U) for (const b of U) { const t = comp(a, comp(s, b)); const k = t.ep.join(',') + '|' + t.cp.join(','); if (best === null || k < best) best = k; } if (pl.has(best)) console.log('PLL duplicate', r.name, pl.get(best)); else pl.set(best, r.name); }
console.log('PLL distinct classes', pl.size, '/21; bad total', bad);
