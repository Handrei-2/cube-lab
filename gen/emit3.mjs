import fs from 'fs';
const sk = JSON.parse(fs.readFileSync('gen/skewb.json', 'utf8'));
const py = JSON.parse(fs.readFileSync('gen/pyra.json', 'utf8'));
const q = JSON.stringify;
const S = (k) => { if (!sk[k]) throw new Error('missing ' + k); return q(sk[k].alg); };
const row = (a, b) => `  [${q(a)}, ${b}],`;
const skBasic = [
  ['Orientação de cantos', 'Sledgehammer', q("R' L R L'")],
  ['Orientação de cantos', 'Hedge Slammer', q("L R' L' R")],
  ['Orientação de cantos', 'Pi (2 cw + 2 ccw)', S('tw2-2|ceid')],
  ['Orientação de cantos', 'Peanut (3 cw + 3 ccw)', S('tw3-3|ceid')],
  ['Orientação de cantos', 'Twist de 3 cantos (horário)', S('tw3-0|ceid')],
  ['Orientação de cantos', 'Twist de 3 cantos (anti-horário)', S('tw0-3|ceid')],
  ['Orientação de cantos', 'Twist de 6 cantos (horário)', S('tw6-0|ceid')],
  ['Orientação de cantos', 'Twist de 6 cantos (anti-horário)', S('tw0-6|ceid')],
  ['Permutação de centros', 'U-Perm (3-ciclo de centros)', S('tw0-0|ce3')],
  ['Permutação de centros', 'Z-Perm (2 trocas de centros)', S('tw0-0|ce2+2')],
  ['Permutação de centros', 'H-Perm (dois 3-ciclos de centros)', S('tw0-0|ce3+3')],
].map(([c, n, a]) => `  [${q(c)}, ${q(n)}, ${a}],`).join('\n');
const skAdv = [
  ['Twist 3 horário + U-Perm', 'tw3-0|ce3'], ['Twist 3 anti-horário + U-Perm', 'tw0-3|ce3'],
  ['Twist 3 horário + Z-Perm', 'tw3-0|ce2+2'], ['Twist 3 anti-horário + Z-Perm', 'tw0-3|ce2+2'],
  ['Twist 6 horário + Z-Perm', 'tw6-0|ce2+2'], ['Twist 6 horário + U-Perm', 'tw6-0|ce3'],
  ['Twist 6 anti-horário + U-Perm', 'tw0-6|ce3'], ['Peanut + U-Perm', 'tw3-3|ce3'],
].map(([n, k]) => `  ['Última camada direta', ${q(n)}, ${S(k)}],`).join('\n');
const P = (g, k) => q(py[g][k].alg);
const pyBasic = [
  ['Sune', P('ll', 'perm3|flip2|150')], ['Anti-Sune', P('ll', 'perm3|flip2|501')],
  ['Right Insert', P('ll', 'perm3|flip0|150')], ['Left Insert', P('ll', 'perm3|flip0|501')],
  ['Flip', P('ll', 'permid|flip2|015')],
].map(([n, a]) => `  ['Última camada LBL', ${q(n)}, ${a}],`).join('\n');
const l4eKeys = Object.entries(py.l4e).sort((a, b) => a[1].len - b[1].len || a[0].localeCompare(b[0])).slice(0, 8);
const l4e = l4eKeys.map(([k, v], i) => `  ['L4E', ${q('L4E ' + (i + 1))}, ${q(v.alg)}],`).join('\n');
const wo = Object.entries(py.centers).sort((a, b) => a[1].len - b[1].len || a[0].localeCompare(b[0])).slice(0, 6).map(([k, v], i) => `  ['WO / Oka (centros)', ${q('WO ' + (i + 1))}, ${q(v.alg)}],`).join('\n');
const out = `import { mk } from '../types/cube'
import type { AlgCase } from '../types/cube'

type Row = [string, string, string]

const SK = 'skewb' as const
const PY = 'pyraminx' as const

/* Skewb: cantos e centros com o resto do puzzle resolvido */
const SKEWB_BASIC: Row[] = [
${skBasic}
]

const SKEWB_ADV: Row[] = [
${skAdv}
]

/* Pyraminx: LBL (3 arestas da última camada) e L4E */
const PYRA_BASIC: Row[] = [
${pyBasic}
]

const PYRA_ADV: Row[] = [
${l4e}
${wo}
]

export const algsSkewb: AlgCase[] = [
  ...SKEWB_BASIC.map(([c, n, a]) => mk(SK, 'basic', c, n, a)),
  ...SKEWB_ADV.map(([c, n, a]) => mk(SK, 'advanced', c, n, a)),
]

export const algsPyraminx: AlgCase[] = [
  ...PYRA_BASIC.map(([c, n, a]) => mk(PY, 'basic', c, n, a)),
  ...PYRA_ADV.map(([c, n, a]) => mk(PY, 'advanced', c, n, a)),
]
`;
fs.writeFileSync('src/data/skewb-pyraminx.ts', out);
console.log(out.split('\n').length, 'lines');
