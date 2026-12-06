import fs from 'fs';
const j = JSON.parse(fs.readFileSync('gen/two.json', 'utf8'));
const inv = m => m.endsWith('2') ? m : m.endsWith("'") ? m[0] : m + "'";
const invAlg = a => a.split(' ').filter(Boolean).reverse().map(inv).join(' ');
const q = s => JSON.stringify(s);
const order = ['H', 'Pi', 'U', 'T', 'L', 'Sune', 'Anti-Sune'];
let cll = '';
for (const t of order) j.cll[t].forEach((c, i) => { cll += `  [${q('CLL · ' + t)}, ${q(`${t} ${i + 1}`)}, ${q(c.alg)}],\n`; });
cll += `  ['CLL · Orientado', 'Troca adjacente', ${q(j.cll['Perm-Adj'][0].alg)}],\n`;
cll += `  ['CLL · Orientado', 'Troca diagonal', ${q(j.cll['Perm-Diag'][0].alg)}],\n`;
const egOrder = ['Orientada', 'Sune', 'Anti-Sune', 'Pi', 'H', 'U', 'T', 'L'];
const eg = egOrder.map(t => `  [${q('EG-1 · ' + t)}, ${q(j.eg[t].alg)}],`).join('\n');
const pbl = [['Adj/Adj', 'Adj/Adj'], ['Adj/Solved', 'Adj/Solved'], ['Diag/Solved', 'Diag/Solved'], ['Diag/Diag', 'Diag/Diag'], ['Solved/Adj', 'Solved/Adj']]
  .map(([n, k]) => `  [${q('PBL ' + n)}, ${q(j.pbl[k].alg)}],`).join('\n');
const letters = Object.keys(j.setups).sort();
j.setups.C = '';
const setups = 'ABCDEFGHIJKLMNOPQRSTUVWX'.split('').filter(l => j.setups[l] !== undefined).map(l => `  [${q(l)}, ${q(j.setups[l])}],`).join('\n');
const oroz = ["[R U R', D]", "[R U' R', D]", "[R U R', D']", "[R U' R', D']", "[R' U R, D]", "[R' U' R, D]", "[R' U R, D']", "[R' U' R, D']"]
  .map((n, i) => `  [${q("Comutador " + (i + 1) + " · " + n)}, ${q(j.orozco[i].alg)}],`).join('\n');
const out = `import { mk } from '../types/cube'
import type { AlgCase } from '../types/cube'

type Row = [string, string]

const P = '2x2' as const
const B = '2x2-bld' as const

/* ----------------------------- 2x2 BÁSICO (Ortega) ----------------------------- */

const ORTEGA_OLL: Row[] = [
  ['Sune', "R U R' U R U2 R'"],
  ['Anti-Sune', "R U2 R' U' R U' R'"],
  ['H', "R U R' U R U' R' U R U2 R'"],
  ['Pi', "R U2 R2 U' R2 U' R2 U2 R"],
  ['U', "F R U R' U' F'"],
  ['T', "R U R' U' R' F R F'"],
  ['L', "F R' F' R U R U' R'"],
]

/** PBL no formato Camada Superior / Camada Inferior */
const ORTEGA_PBL: Row[] = [
${pbl.replace(/\[("PBL [^"]+"), /g, '[$1, ')}
]

/* ----------------------------- 2x2 AVANÇADO (CLL + EG-1) ----------------------------- */

const CLL_ROWS: Array<[string, string, string]> = [
${cll}]

const EG1_ROWS: Row[] = [
${eg}
]

/* ----------------------------- 2x2 BLD ----------------------------- */

const Y_PERM = ${q(j.Y)}
const J_PERM = "R U R' F' R U R' U' R' F R2 U' R'"

/** Setup de cada letra Speffz (buffer UBL = A/E/R) para usar com a Y-Perm */
const SETUPS: Row[] = [
${setups}
]

const OROZCO_ROWS: Row[] = [
${oroz}
]

const invert = (a: string): string =>
  a
    .split(' ')
    .filter(Boolean)
    .reverse()
    .map((m) => (m.endsWith('2') ? m : m.endsWith("'") ? m.slice(0, -1) : m + "'"))
    .join(' ')

export const algs2x2: AlgCase[] = [
  ...ORTEGA_OLL.map(([n, a]) => mk(P, 'basic', 'Ortega · OLL', n, a)),
  ...ORTEGA_PBL.map(([n, a]) => mk(P, 'basic', 'Ortega · PBL', n, a)),
  ...CLL_ROWS.map(([c, n, a]) => mk(P, 'advanced', c, n, a)),
  ...EG1_ROWS.map(([c, a]) => mk(P, 'advanced', 'EG-1', c.replace('EG-1 · ', 'EG-1 '), a)),
]

export const algs2x2Bld: AlgCase[] = [
  mk(B, 'basic', 'Old Pochmann · Troca', 'Y-Perm (troca buffer ↔ alvo)', Y_PERM, { alt: J_PERM }),
  mk(B, 'basic', 'Old Pochmann · Troca', 'J-Perm (troca alternativa)', J_PERM),
  mk(B, 'basic', 'Old Pochmann · Ciclo', 'Quebra de ciclo (peça pendente)', Y_PERM, { setup: "Setup da primeira peça fora do lugar (tabela Speffz)" }),
  mk(B, 'basic', 'Old Pochmann · Ciclo', 'Paridade (número ímpar de trocas)', Y_PERM, { alt: J_PERM, setup: 'Setup da última letra' }),
  ...SETUPS.map(([l, s]) =>
    mk(B, 'basic', 'Setup Speffz', \`Letra \${l}\`, s ? \`\${s} \${Y_PERM} \${invert(s)}\` : Y_PERM, { setup: s || undefined }),
  ),
  ...OROZCO_ROWS.map(([n, a]) => mk(B, 'advanced', 'Orozco · Comutadores de 8', n, a)),
]
`;
fs.writeFileSync('src/data/2x2.ts', out);
