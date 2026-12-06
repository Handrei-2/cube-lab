import { puzzles } from 'cubing/puzzles';
import fs from 'fs';
const kp = await puzzles['3x3x3'].kpuzzle();
const tr = (alg) => { const d = kp.algToTransformation(alg).transformationData; return { ep: d.EDGES.permutation, eo: d.EDGES.orientationDelta, cp: d.CORNERS.permutation, co: d.CORNERS.orientationDelta }; };
const comp = (a, b) => ({
  ep: b.ep.map(j => a.ep[j]), eo: b.ep.map((j, i) => (a.eo[j] + b.eo[i]) % 2),
  cp: b.cp.map(j => a.cp[j]), co: b.cp.map((j, i) => (a.co[j] + b.co[i]) % 3),
});
const names = process.argv[3]==='F' ? ['R',"R'",'R2','U',"U'",'U2','F',"F'",'F2'] : ['R',"R'",'R2','U',"U'",'U2'];
const M = names.map(tr);
const face = names.map(n => n[0]);
const id = tr('');
const key = s => s.ep.join(',') + '|' + s.eo.join('') + '|' + s.cp.join(',') + '|' + s.co.join('');
// sanity: compose vs kpuzzle
{ const seq = ["R","U","R'","U'","F"]; let s = id; for (const m of ["R","U","R'","U'"]) s = comp(s, tr(m)); const t = tr("R U R' U'"); if (key(s) !== key(t)) throw new Error('compose mismatch'); }
const inv = m => m.endsWith('2') ? m : m.endsWith("'") ? m[0] : m + "'";
const MAXD = Number(process.argv[2] || 12);
const seen = new Map([[key(id), []]]);
let frontier = [{ s: id, seq: [], f: -1 }];
const results = new Map(); // class -> {seq}
const Uk = [tr(''), tr('U'), tr('U2'), tr("U'")];
function consider(s, seq) {
  for (const i of [4,5,6,7,9,10,11]) { const pe = s.ep[i]; if (pe !== i || s.eo[i] !== 0) return; }
  for (const i of [5,6,7]) { if (s.cp[i] !== i || s.co[i] !== 0) return; }
  const pk = c => { const p = s.cp.indexOf(4), q = s.ep.indexOf(8); return [p, s.co[p], q, s.eo[q]]; };
  const [p, o, q, e] = pk();
  if (p === 4 && o === 0 && q === 8 && e === 0) return;
  const keys = [];
  for (const u of Uk) { const t = comp(s, u); const p2 = t.cp.indexOf(4), q2 = t.ep.indexOf(8); keys.push([p2, t.co[p2], q2, t.eo[q2]].join(',')); }
  const canon = keys.slice().sort()[0];
  const cur = results.get(canon);
  if (!cur || seq.length < cur.seq.length) results.set(canon, { seq, p, q, o, e });
}
for (let d = 1; d <= MAXD; d++) {
  const next = [];
  for (const { s, seq, f } of frontier) {
    for (let m = 0; m < names.length; m++) {
      if (face[m] === (f >= 0 ? face[f] : '')) continue;
      const t = comp(s, M[m]); const k = key(t);
      if (seen.has(k)) continue;
      const nseq = seq.concat(names[m]);
      seen.set(k, 1); consider(t, nseq);
      next.push({ s: t, seq: nseq, f: m });
    }
  }
  frontier = next;
  console.log('depth', d, 'states', next.length, 'classes', results.size);
}
const out = [...results.entries()].map(([c, r]) => {
  const alg = r.seq.slice().reverse().map(inv).join(' ');
  const cornerSlot = r.p === 4, edgeSlot = r.q === 8;
  const type = cornerSlot && edgeSlot ? 0 : cornerSlot ? 1 : edgeSlot ? 2 : 3;
  return { c, alg, len: r.seq.length, type };
}).sort((a, b) => a.type - b.type || a.len - b.len || a.alg.localeCompare(b.alg));
fs.writeFileSync('gen/f2l.json', JSON.stringify(out, null, 1));
console.log(out.length, out.map(o => o.type + ':' + o.alg).join('\n'));
