import { puzzles } from 'cubing/puzzles';
const kp = await puzzles['3x3x3'].kpuzzle();
const tr = a => { const d = kp.algToTransformation(a).transformationData; return { ep: d.EDGES.permutation, eo: d.EDGES.orientationDelta, cp: d.CORNERS.permutation, co: d.CORNERS.orientationDelta, ce: d.CENTERS.permutation }; };
const comp = (a, b) => ({ ep: b.ep.map(j => a.ep[j]), eo: b.ep.map((j, i) => (a.eo[j] + b.eo[i]) % 2), cp: b.cp.map(j => a.cp[j]), co: b.cp.map((j, i) => (a.co[j] + b.co[i]) % 3), ce: b.ce.map(j => a.ce[j]) });
const rots = ['', 'y', "y'", 'y2', 'x', "x'", 'x2', 'z', "z'", 'z2'];
const norm = alg => { for (const r of rots) { const t = tr(alg + ' ' + r); if (t.ce.every((c, i) => c === i)) return t; } throw new Error('norm ' + alg); };
const U = [tr(''), tr('U'), tr('U2'), tr("U'")];
const cls = alg => { const s = norm(alg); let best = null; for (const a of U) for (const b of U) { const t = comp(a, comp(s, b)); const k = t.ep.join() + '|' + t.eo.join('') + '|' + t.cp.join() + '|' + t.co.join(''); if (best === null || k < best) best = k; } return best; };
const pairs = {
  Ua: ["R U' R U R U R U' R' U' R2", "M2 U M U2 M' U M2"],
  Ub: ["R2 U R U R' U' R' U' R' U R'", "M2 U' M U2 M' U' M2"],
  Aa: ["x R' U R' D2 R U' R' D2 R2 x'", "x L2 D2 L' U' L D2 L' U L' x'"],
  Ab: ["x R2 D2 R U R' D2 R U' R x'", "x L U' L D2 L' U L D2 L2 x'"],
  E: ["x' R U' R' D R U R' D' R U R' D R U' R' D' x", "x' L' U L D' L' U' L D L' U' L D' L' U L D x"],
  Nb: ["R' U R U' R' F' U' F R U R' F R' F' R U' R", "r' D' F r U' r' F' D r2 U r' U' r' F r F'"],
};
const all = new Set();
for (const [n, [o, w]] of Object.entries(pairs)) { const a = cls(o), b = cls(w); console.log(n, a === b ? 'mesma classe' : 'DIFERENTE'); }
