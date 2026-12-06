import { mk } from '../types/cube'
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
  ["PBL Adj/Adj", "F2 U' F2 U2 R2 U' R2"],
  ["PBL Adj/Solved", "R2 F2 R' U' R F2 R' U R'"],
  ["PBL Diag/Solved", "F2 U' R U' R' U F2 U R U R'"],
  ["PBL Diag/Diag", "R2 F2 R2"],
  ["PBL Solved/Adj", "R2 F2 R' U' F U2 F' U R'"],
]

/* ----------------------------- 2x2 AVANÇADO (CLL + EG-1) ----------------------------- */

const CLL_ROWS: Array<[string, string, string]> = [
  ["CLL · H", "H 1", "R2 U2 R' U2 R2"],
  ["CLL · H", "H 2", "R2 F' U2 F2 R2 F' R2"],
  ["CLL · H", "H 3", "R U2 F' R2 F' R2 F U2 R'"],
  ["CLL · H", "H 4", "F2 U' F2 U' F' U2 F2 R U' R'"],
  ["CLL · Pi", "Pi 1", "F2 U2 R' U' R2 U' F2 U' R'"],
  ["CLL · Pi", "Pi 2", "R' U R2 U' R2 U' R2 U R'"],
  ["CLL · Pi", "Pi 3", "R2 U R2 F' U2 F R2 U' R2"],
  ["CLL · Pi", "Pi 4", "F R2 F' R U2 F' U F U R'"],
  ["CLL · Pi", "Pi 5", "F U' R' F' R U2 F' R U2 R'"],
  ["CLL · Pi", "Pi 6", "R' U R' F' R2 U2 F' R U R'"],
  ["CLL · U", "U 1", "R F R F' U' R'"],
  ["CLL · U", "U 2", "F' R F' R F R' F U R'"],
  ["CLL · U", "U 3", "F2 U' F U F2 U R U2 R'"],
  ["CLL · U", "U 4", "R2 F2 U F R' F R' U R'"],
  ["CLL · U", "U 5", "R2 U F' U2 F U' R' U2 R'"],
  ["CLL · U", "U 6", "F2 U' R U R' U F2 R U' R'"],
  ["CLL · T", "T 1", "F' U F U2 R U2 R'"],
  ["CLL · T", "T 2", "F' U' F U R U R'"],
  ["CLL · T", "T 3", "F' R F U' R U F' U R'"],
  ["CLL · T", "T 4", "F2 U' F' U F2 U' R U' R'"],
  ["CLL · T", "T 5", "R U2 F2 R' F' U F' U R'"],
  ["CLL · T", "T 6", "R2 U2 R' U2 R' F R F' U' R'"],
  ["CLL · L", "L 1", "F' U F U R U' R'"],
  ["CLL · L", "L 2", "F' U2 F U2 R U R'"],
  ["CLL · L", "L 3", "F R2 F' U' R2 U' R' U R2"],
  ["CLL · L", "L 4", "F' U2 F U R2 U R U' R2"],
  ["CLL · L", "L 5", "R' F2 R F' R' F2 R2 U' R'"],
  ["CLL · L", "L 6", "R2 U' R U2 R' U2 R U' R2"],
  ["CLL · Sune", "Sune 1", "R F' U' F R' U' R"],
  ["CLL · Sune", "Sune 2", "R U R' U R U2 R'"],
  ["CLL · Sune", "Sune 3", "F R' F' R U2 R U2 R'"],
  ["CLL · Sune", "Sune 4", "F' R2 F R2 F R' U' R"],
  ["CLL · Sune", "Sune 5", "R2 F R U2 F U2 R' F' R2"],
  ["CLL · Sune", "Sune 6", "R2 U' F' U2 F U' R2 U R'"],
  ["CLL · Anti-Sune", "Anti-Sune 1", "R U2 R' U' R U' R'"],
  ["CLL · Anti-Sune", "Anti-Sune 2", "R' F R F' R U R'"],
  ["CLL · Anti-Sune", "Anti-Sune 3", "F U2 F' U2 F' R U R'"],
  ["CLL · Anti-Sune", "Anti-Sune 4", "F' U F R' U2 R' U2 R"],
  ["CLL · Anti-Sune", "Anti-Sune 5", "R2 F R U2 F' U2 R' F' R2"],
  ["CLL · Anti-Sune", "Anti-Sune 6", "R2 U F R2 F' U R2 U' R"],
  ['CLL · Orientado', 'Troca adjacente', "R2 F2 R' U' R F2 R' U R'"],
  ['CLL · Orientado', 'Troca diagonal', "F2 U' R U' R' U F2 U R U R'"],
]

const EG1_ROWS: Row[] = [
  ["EG-1 · Orientada", "R U' F U2 F' U R'"],
  ["EG-1 · Sune", "F' U R2 F2 U R'"],
  ["EG-1 · Anti-Sune", "F U' R2 F2 U' R"],
  ["EG-1 · Pi", "R U' R2 F R2 U' R'"],
  ["EG-1 · H", "R' F' R' F2 U R' U R'"],
  ["EG-1 · U", "R2 U' R' U2 R' U2 R'"],
  ["EG-1 · T", "F' R U2 F' U R2 U' R'"],
  ["EG-1 · L", "R U2 R F' U2 F U R'"],
]

/* ----------------------------- 2x2 BLD ----------------------------- */

const Y_PERM = "F R U' R' U' R U R' F' R U R' U' R' F R F'"
const J_PERM = "R U R' F' R U R' U' R' F R2 U' R'"

/** Setup de cada letra Speffz (buffer UBL = A/E/R) para usar com a Y-Perm */
const SETUPS: Row[] = [
  ["B", "R D' F'"],
  ["C", ""],
  ["D", "F R' F'"],
  ["F", "F"],
  ["G", "D R"],
  ["H", "U2 B'"],
  ["I", "F2 R"],
  ["J", "F R"],
  ["K", "R"],
  ["L", "F' R"],
  ["M", "R' F'"],
  ["N", "R2 F'"],
  ["O", "R F'"],
  ["P", "F'"],
  ["Q", "R'"],
  ["S", "U2 L"],
  ["T", "D' F'"],
  ["U", "F2"],
  ["V", "D R2"],
  ["W", "R2"],
  ["X", "L F"],
]

const OROZCO_ROWS: Row[] = [
  ["Comutador 1 · [R U R', D]", "R U R' D R U' R' D'"],
  ["Comutador 2 · [R U' R', D]", "R U' R' D R U R' D'"],
  ["Comutador 3 · [R U R', D']", "R U R' D' R U' R' D"],
  ["Comutador 4 · [R U' R', D']", "R U' R' D' R U R' D"],
  ["Comutador 5 · [R' U R, D]", "R' U R D R' U' R D'"],
  ["Comutador 6 · [R' U' R, D]", "R' U' R D R' U R D'"],
  ["Comutador 7 · [R' U R, D']", "R' U R D' R' U' R D"],
  ["Comutador 8 · [R' U' R, D']", "R' U' R D' R' U R D"],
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
    mk(B, 'basic', 'Setup Speffz', `Letra ${l}`, s ? `${s} ${Y_PERM} ${invert(s)}` : Y_PERM, { setup: s || undefined }),
  ),
  ...OROZCO_ROWS.map(([n, a]) => mk(B, 'advanced', 'Orozco · Comutadores de 8', n, a)),
]
