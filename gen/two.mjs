import { puzzles } from 'cubing/puzzles';
import fs from 'fs';
const kp = await puzzles['2x2x2'].kpuzzle();
const tr = (alg) => { const d = kp.algToTransformation(alg).transformationData.CORNERS; return { cp: Array.from(d.permutation), co: Array.from(d.orientationDelta) }; };
const comp = (a, b) => ({ cp: b.cp.map(j => a.cp[j]), co: b.cp.map((j, i) => (a.co[j] + b.co[i]) % 3) });
const inv = m => m.endsWith('2') ? m : m.endsWith("'") ? m[0] : m + "'";
const invAlg = a => a.split(' ').filter(Boolean).reverse().map(inv).join(' ');
const names = ['R',"R'",'R2','U',"U'",'U2','F',"F'",'F2'];
const face = names.map(n => n[0]);
const M = names.map(tr);
const cap = 3700000;
const CP = new Uint8Array(cap * 8), CO = new Uint8Array(cap * 8), par = new Int32Array(cap), mv = new Int8Array(cap).fill(-1), dep = new Uint8Array(cap);
const order = [0,1,2,3,4,5,7];
const enc = (cp, co) => { let k = 0; for (const i of order) { k = k * 8 + cp[i]; k = k * 3 + co[i]; } return k; };
const map = new Map();
for (let i = 0; i < 8; i++) CP[i] = i;
map.set(enc(CP.subarray(0, 8), CO.subarray(0, 8)), 0);
let count = 1;
const ncp = new Uint8Array(8), nco = new Uint8Array(8);
for (let h = 0; h < count; h++) {
  const lf = mv[h] >= 0 ? face[mv[h]] : '';
  for (let m = 0; m < 9; m++) {
    if (face[m] === lf) continue;
    for (let i = 0; i < 8; i++) { const j = M[m].cp[i]; ncp[i] = CP[h * 8 + j]; nco[i] = (CO[h * 8 + j] + M[m].co[i]) % 3; }
    const k = enc(ncp, nco);
    if (map.has(k)) continue;
    map.set(k, count);
    CP.set(ncp, count * 8); CO.set(nco, count * 8); par[count] = h; mv[count] = m; dep[count] = dep[h] + 1; count++;
  }
}
console.log('states', count);
const seqOf = idx => { const s = []; while (idx > 0) { s.push(names[mv[idx]]); idx = par[idx]; } return s.reverse(); };
const solOf = idx => seqOf(idx).reverse().map(inv).join(' ');
const st = idx => ({ cp: Array.from(CP.subarray(idx * 8, idx * 8 + 8)), co: Array.from(CO.subarray(idx * 8, idx * 8 + 8)) });
const idxOf = s => map.get(enc(s.cp, s.co));
const U = [tr(''), tr('U'), tr('U2'), tr("U'")];
const canonPat = v => { let best = null; for (let r = 0; r < 4; r++) { const s = [0,1,2,3].map(i => v[(i + r) % 4]).join(''); if (best === null || s < best) best = s; } return best; };
// orientation types from known algs
const typeAlgs = { 'Sune': "R U R' U R U2 R'", 'Anti-Sune': "R U2 R' U' R U' R'", 'H': "R U R' U R U' R' U R U2 R'", 'Pi': "R U2 R2 U' R2 U' R2 U2 R", 'U': "F R U R' U' F'", 'T': "R U R' U' R' F R F'", 'L': "F R' F' R U R U' R'" };
const patType = {};
for (const [n, a] of Object.entries(typeAlgs)) { const s = tr(invAlg(a)); patType[canonPat(s.co.slice(0, 4))] = n; }
console.log('patterns', patType);
const layerType = (s, base) => { // pieces located at base..base+3
  const q = [0,1,2,3].map(k => s.cp[base + k] - base);
  if (q.some(x => x < 0 || x > 3)) return 'mixed';
  let best = 9, bestMis = [];
  for (let r = 0; r < 4; r++) { const mis = []; for (let k = 0; k < 4; k++) if (q[(k + r) % 4] !== k) mis.push(k); if (mis.length < best) { best = mis.length; bestMis = mis; } }
  if (best === 0) return 'Solved';
  if (best === 2) return ((bestMis[1] - bestMis[0]) % 2 === 0) ? 'Diag' : 'Adj';
  return best === 3 ? '3cyc' : 'Double';
};
const bottomSolved = s => [4,5,6,7].every(i => s.cp[i] === i && s.co[i] === 0);
// ---- CLL
const classes = new Map();
for (let idx = 0; idx < count; idx++) {
  const s = st(idx);
  if (!bottomSolved(s)) continue;
  const pat = canonPat(s.co.slice(0, 4));
  let type = patType[pat];
  if (!type) { if (s.co.slice(0, 4).every(x => x === 0)) { const t = layerType(s, 0); if (t === 'Adj' || t === 'Diag') type = 'Perm-' + t; } }
  if (!type) continue;
  let best = null;
  for (const a of U) for (const b of U) { const t = comp(a, comp(s, b)); const k = idxOf(t); if (k === undefined) continue; const key = enc(t.cp, t.co); if (best === null || key < best) best = key; }
  const rec = classes.get(best);
  if (!rec || dep[idx] < dep[rec.idx]) classes.set(best, { idx, type });
}
const cll = {};
for (const { idx, type } of classes.values()) (cll[type] ||= []).push({ alg: solOf(idx), len: dep[idx] });
for (const t in cll) cll[t].sort((a, b) => a.len - b.len || a.alg.localeCompare(b.alg));
console.log('CLL counts', Object.fromEntries(Object.entries(cll).map(([k, v]) => [k, v.length])), 'total', Object.values(cll).reduce((a, v) => a + v.length, 0));
// ---- PBL (all oriented)
const pbl = {};
for (let idx = 0; idx < count; idx++) {
  const s = st(idx);
  if (s.co.some(x => x !== 0)) continue;
  const t = layerType(s, 0), b = layerType(s, 4);
  if (t === 'mixed' || b === 'mixed') continue;
  const k = t + '/' + b;
  if (!pbl[k] || dep[idx] < pbl[k].len) pbl[k] = { alg: solOf(idx), len: dep[idx] };
}
console.log('PBL', JSON.stringify(pbl));
// ---- EG-1 (bottom oriented + adjacent swap; top grouped by orientation type)
const eg = {};
for (let idx = 0; idx < count; idx++) {
  const s = st(idx);
  if ([4,5,6,7].some(i => s.co[i] !== 0)) continue;
  if (layerType(s, 4) !== 'Adj' || layerType(s, 0) === 'mixed') continue;
  const top = s.co.slice(0, 4);
  let type = patType[canonPat(top)];
  if (!type) { if (top.every(x => x === 0) && layerType(s, 0) !== 'Solved') type = 'Orientada'; }
  if (!type) continue;
  if (!eg[type] || dep[idx] < eg[type].len) eg[type] = { alg: solOf(idx), len: dep[idx] };
}
console.log('EG1', JSON.stringify(eg));
// ---- Orozco check
const orozco = [];
const cands = ["R U R' D R U' R' D'","R U' R' D R U R' D'","R U R' D' R U' R' D","R U' R' D' R U R' D","R' U R D R' U' R D'","R' U' R D R' U R D'","R' U R D' R' U' R D","R' U' R D' R' U R D","R U R' F R U' R' F'","R' F R F' R' F R F'"];
for (const a of cands) { try { const s = tr(a); const moved = s.cp.map((p, i) => p !== i ? i : -1).filter(x => x >= 0); orozco.push({ alg: a, moved, co: s.co }); } catch (e) { orozco.push({ alg: a, err: String(e).slice(0, 60) }); } }
console.log('OROZCO', JSON.stringify(orozco));
// ---- BLD setups
const slots = { 0: ['C','M','J'], 1: ['B','Q','N'], 2: ['A','E','R'], 3: ['D','I','F'], 4: ['V','K','P'], 5: ['U','G','L'], 6: ['X','S','H'], 7: ['W','O','T'] };
const Y = "F R U' R' U' R U R' F' R U R' U' R' F R F'";
const yT = tr(Y);
console.log('Y moved', yT.cp.map((p, i) => p !== i ? i : -1).filter(x => x >= 0), yT.co);
const allNames = []; for (const f of ['R','U','F','L','D','B']) for (const a of ['', "'", '2']) allNames.push(f + a);
let ok = true; const T2 = {}; for (const n of allNames) { try { T2[n] = tr(n); } catch (e) { ok = false; console.log('no', n); } }
const setups = {};
const idT = tr('');
const found = {};
function search(maxd) {
  let fr = [{ s: idT, seq: [], f: '' }];
  const seenS = new Set();
  const consider = (s, seq) => {
    const sinv = tr(invAlg(seq.join(' ')) || '');
    const full = comp(comp(s, yT), sinv);
    const moved = full.cp.map((p, i) => p !== i ? i : -1).filter(x => x >= 0);
    if (moved.length !== 2 || !moved.includes(2)) return;
    const pos = full.cp.indexOf(2);
    if (pos === 2) return;
    const letter = slots[pos][full.co[pos]];
    if (!found[letter]) found[letter] = seq.join(' ');
  };
  consider(idT, []);
  for (let d = 1; d <= maxd; d++) {
    const nx = [];
    for (const { s, seq, f } of fr) for (const n of Object.keys(T2)) { if (n[0] === f) continue; const t = comp(s, T2[n]); const sq = seq.concat(n); consider(t, sq); nx.push({ s: t, seq: sq, f: n[0] }); }
    fr = nx;
  }
}
search(4);
console.log('SETUPS', JSON.stringify(found), Object.keys(found).length);
fs.writeFileSync('gen/two.json', JSON.stringify({ cll, pbl, eg, orozco, setups: found, Y }, null, 1));
