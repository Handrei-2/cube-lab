import { puzzles } from 'cubing/puzzles';
import fs from 'fs';
const kp = await puzzles['skewb'].kpuzzle();
const tr = a => { const d = kp.algToTransformation(a).transformationData; return { cp: Array.from(d.CORNERS.permutation), co: Array.from(d.CORNERS.orientationDelta), ce: Array.from(d.CENTERS.permutation) }; };
const names = ['R',"R'",'L',"L'",'U',"U'",'B',"B'"];
const M = names.map(tr);
const face = names.map(n => n[0]);
const inv = m => m.endsWith("'") ? m[0] : m + "'";
for (const n of ['R','U']) console.log(n, JSON.stringify(tr(n)));
const cap = 3200000;
const CP = new Uint8Array(cap*8), CO = new Uint8Array(cap*8), CE = new Uint8Array(cap*6), par = new Int32Array(cap), mv = new Int8Array(cap).fill(-1), dep = new Uint8Array(cap);
const enc = (cp, co, ce) => { let k = 0; for (let i = 0; i < 8; i++) { k = k*8 + cp[i]; k = k*3 + co[i]; } for (let i = 0; i < 6; i++) k = k*6 + ce[i]; return k; };
const map = new Map();
for (let i = 0; i < 8; i++) CP[i] = i; for (let i = 0; i < 6; i++) CE[i] = i;
map.set(enc(CP.subarray(0,8), CO.subarray(0,8), CE.subarray(0,6)), 0);
let count = 1;
const ncp = new Uint8Array(8), nco = new Uint8Array(8), nce = new Uint8Array(6);
for (let h = 0; h < count; h++) {
  const lf = mv[h] >= 0 ? face[mv[h]] : '';
  for (let m = 0; m < 8; m++) {
    if (face[m] === lf) continue;
    for (let i = 0; i < 8; i++) { const j = M[m].cp[i]; ncp[i] = CP[h*8+j]; nco[i] = (CO[h*8+j] + M[m].co[i]) % 3; }
    for (let i = 0; i < 6; i++) nce[i] = CE[h*6 + M[m].ce[i]];
    const k = enc(ncp, nco, nce);
    if (map.has(k)) continue;
    map.set(k, count); CP.set(ncp, count*8); CO.set(nco, count*8); CE.set(nce, count*6); par[count] = h; mv[count] = m; dep[count] = dep[h] + 1; count++;
  }
}
console.log('states', count);
const sol = idx => { const s = []; while (idx > 0) { s.push(names[mv[idx]]); idx = par[idx]; } return s.reverse().reverse().map(inv).join(' '); };
const cyc = (arr) => { const seen = new Set(); const c = []; for (let i = 0; i < arr.length; i++) { if (seen.has(i)) continue; let l = 0, j = i; while (!seen.has(j)) { seen.add(j); j = arr[j]; l++; } if (l > 1) c.push(l); } return c.sort().join('+') || 'id'; };
const best = {};
for (let idx = 0; idx < count; idx++) {
  const cp = Array.from(CP.subarray(idx*8, idx*8+8)), co = Array.from(CO.subarray(idx*8, idx*8+8)), ce = Array.from(CE.subarray(idx*6, idx*6+6));
  if (!cp.every((p, i) => p === i)) continue;
  const n1 = co.filter(x => x === 1).length, n2 = co.filter(x => x === 2).length;
  const key = `tw${n1}-${n2}|ce${cyc(ce)}`;
  if (key === 'tw0-0|ceid') continue;
  if (!best[key] || dep[idx] < best[key].len) best[key] = { alg: sol(idx), len: dep[idx] };
}
const out = Object.entries(best).sort((a,b)=>a[1].len-b[1].len);
console.log(out.map(([k,v]) => `${k} (${v.len}): ${v.alg}`).join('\n'));
fs.writeFileSync('gen/skewb.json', JSON.stringify(best, null, 1));
