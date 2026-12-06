import { puzzles } from 'cubing/puzzles';
import fs from 'fs';
const kp = await puzzles['pyraminx'].kpuzzle();
const names = ['U',"U'",'L',"L'",'R',"R'",'B',"B'"];
const tr = a => { const d = kp.algToTransformation(a).transformationData; const o = {}; for (const k of Object.keys(d)) o[k] = { p: Array.from(d[k].permutation), o: Array.from(d[k].orientationDelta) }; return o; };
const M = names.map(tr);
console.log(Object.keys(M[0]), JSON.stringify(M[0]), JSON.stringify(tr('u')));
const orbits = ['EDGES','CORNERS'];
const mods = { EDGES: 2, CORNERS: 3, CORNERS2: 3 };
console.log(mods);
const comp = (a, b) => { const r = {}; for (const k of orbits) { const m = mods[k]; r[k] = { p: b[k].p.map(j => a[k].p[j]), o: b[k].p.map((j, i) => (a[k].o[j] + b[k].o[i]) % m) }; } return r; };
const key = s => orbits.map(k => s[k].p.join('') + s[k].o.join('')).join('|');
const id = tr('');
const face = names.map(n => n[0]);
const inv = m => m.endsWith("'") ? m[0] : m + "'";
const seen = new Map([[key(id), 1]]);
let fr = [{ s: id, seq: [], f: '' }]; const all = [{ s: id, seq: [] }];
for (let d = 1; d <= 11; d++) { const nx = []; for (const { s, seq, f } of fr) for (let m = 0; m < 8; m++) { if (face[m] === f) continue; const t = comp(s, M[m]); const k = key(t); if (seen.has(k)) continue; seen.set(k, 1); const e = { s: t, seq: seq.concat(names[m]), f: face[m] }; nx.push(e); all.push(e); } fr = nx; }
console.log('states', all.length);
const solved = (s, k, idxs) => idxs.every(i => s[k].p[i] === i && s[k].o[i] === 0);
const edgesK = 'EDGES', cenK = 'CORNERS';
const uMove = M[0][edgesK].p; const uEdges = uMove.map((p, i) => p !== i ? i : -1).filter(x => x >= 0);
const other = [0,1,2,3,4,5].filter(i => !uEdges.includes(i));
console.log('edgesK', edgesK, 'cenK', cenK, 'U edges', uEdges, 'other', other);
const cyc = arr => { const seen = new Set(); const c = []; for (let i = 0; i < arr.length; i++) { if (seen.has(i)) continue; let l = 0, j = i; while (!seen.has(j)) { seen.add(j); j = arr[j]; l++; } if (l > 1) c.push(l); } return c.join('+') || 'id'; };
const out = { ll: {}, l4e: {}, centers: {} };
for (const { s, seq } of all) {
  const sol = seq.slice().reverse().map(inv).join(' ');
  const cenOK = s[cenK].p.every((p, i) => p === i) && s[cenK].o.every(x => x === 0);
  if (cenOK && solved(s, edgesK, other)) { const k = cyc(uEdges.map(i => s[edgesK].p[i])) ; const fl = uEdges.filter(i => s[edgesK].o[i]).length; const key2 = 'perm' + cyc(s[edgesK].p) + '|flip' + fl + '|' + uEdges.map(i=>s[edgesK].p[i]).join(''); if (key2 !== 'permid|flip0|' + uEdges.join('')) { if (!out.ll[key2] || seq.length < out.ll[key2].len) out.ll[key2] = { alg: sol, len: seq.length }; } }
  // L4E: one extra bottom edge (other[0]) also free
  if (cenOK && solved(s, edgesK, other.slice(1))) { const key3 = 'perm' + cyc(s[edgesK].p) + '|flips' + s[edgesK].o.join(''); if (!(s[edgesK].p.every((p, i) => p === i) && s[edgesK].o.every(x => x === 0))) if (!out.l4e[key3] || seq.length < out.l4e[key3].len) out.l4e[key3] = { alg: sol, len: seq.length }; }
  // centers only
  if (s[edgesK].p.every((p, i) => p === i) && s[edgesK].o.every(x => x === 0) && !cenOK) { const key4 = 'c' + s[cenK].p.join('') + s[cenK].o.join(''); if (!out.centers[key4] || seq.length < out.centers[key4].len) out.centers[key4] = { alg: sol, len: seq.length }; }
}
for (const g of ['ll', 'l4e', 'centers']) { console.log(g, Object.keys(out[g]).length); console.log(Object.entries(out[g]).sort((a,b)=>a[1].len-b[1].len).slice(0, 30).map(([k, v]) => k + ' (' + v.len + '): ' + v.alg).join('\n')); }
fs.writeFileSync('gen/pyra.json', JSON.stringify(out, null, 1));
