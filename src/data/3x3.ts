import { mk } from '../types/cube'
import type { AlgCase, Level } from '../types/cube'

type Row = [string, string]

const P = '3x3' as const
const cases = (level: Level, category: string, rows: Row[]): AlgCase[] =>
  rows.map(([name, alg]) => mk(P, level, category, name, alg))

/* ----------------------------- BÁSICO (CFOP 2-Look) ----------------------------- */

const BASIC_F2L: Row[] = [
  ['Inserção direita (par montado)', "R U R'"],
  ['Inserção direita (par invertido)', "R U' R'"],
  ['Inserção frontal (par montado)', "F' U' F"],
  ['Inserção frontal (par invertido)', "F' U F"],
]

const BASIC_OLL_CROSS: Row[] = [
  ['Ponto (sem arestas orientadas)', "F R U R' U' F' f R U R' U' f'"],
  ['Linha', "F R U R' U' F'"],
  ['L (ângulo)', "f R U R' U' f'"],
]

const BASIC_OCLL: Row[] = [
  ['Sune', "R U R' U R U2 R'"],
  ['Anti-Sune', "R U2 R' U' R U' R'"],
  ['H', "R U R' U R U' R' U R U2 R'"],
  ['Pi', "R U2 R2 U' R2 U' R2 U2 R"],
  ['U', "R2 D R' U2 R D' R' U2 R'"],
  ['T', "r U R' U' r' F R F'"],
  ['L', "F R' F' r U R U' r'"],
]

const BASIC_PLL: Row[] = [
  ['Aa', "x R' U R' D2 R U' R' D2 R2 x'"],
  ['Ab', "x R2 D2 R U R' D2 R U' R x'"],
  ['E', "x' R U' R' D R U R' D' R U R' D R U' R' D' x"],
  ['Ua', "R U' R U R U R U' R' U' R2"],
  ['Ub', "R2 U R U R' U' R' U' R' U R'"],
  ['H', 'M2 U M2 U2 M2 U M2'],
  ['Z', "M' U M2 U M2 U M' U2 M2"],
]

/* ----------------------------- AVANÇADO (CFOP completo) ----------------------------- */

const F2L_CATS = ['F2L · Par no slot', 'F2L · Canto no slot', 'F2L · Aresta no slot', 'F2L · Ambos na camada U']
const F2L_ROWS: Array<[number, string]> = [
  [0, "R F U R U' R' F' U' R'"],
  [0, "R U F R U R' U' F' R'"],
  [0, "R2 U2 F R' F' U2 R' U2 R'"],
  [0, "R2 U2 F R2 F' U2 R' U R'"],
  [0, "R2 U2 R' U' R U' R' U2 R'"],
  [1, "F' U F R U R'"],
  [1, "F' U F2 R' F' R"],
  [1, "F' U2 F R U2 R'"],
  [1, "R U' R' F' U' F"],
  [1, "F' U F U R U' R'"],
  [1, "R U' R' F R' F' R"],
  [2, "F' U2 F R U R'"],
  [2, "F' U' F U R U' R'"],
  [2, "R U R' F R' F' R"],
  [2, "R U' R' U2 R U' R'"],
  [2, "R U2 R' U R U R'"],
  [2, "R2 U2 R2 U' R2 U' R2"],
  [3, "F' U F"],
  [3, "F' U' F"],
  [3, "R U R'"],
  [3, "R U' R'"],
  [3, "F' U' F R U R'"],
  [3, "F' U' F2 R' F' R"],
  [3, "F' U2 F2 R' F' R"],
  [3, "R U2 R2 F R F'"],
  [3, "F U2 F2 U' F2 U' F'"],
  [3, "F' U F U' F' U' F"],
  [3, "F' U F U2 R U R'"],
  [3, "F' U' F U' F' U' F"],
  [3, "F' U' F U2 F' U F"],
  [3, "F' U2 F U F' U' F"],
  [3, "F' U2 F U' R U R'"],
  [3, "F2 U2 F U F' U F2"],
  [3, "R U R' U2 R U' R'"],
  [3, "R U' R' U R U R'"],
  [3, "R U' R' U' R U R'"],
  [3, "R U' R' U2 F' U' F"],
  [3, "R U2 R' U' R U R'"],
  [3, "R U2 R' U2 R U' R'"],
  [3, "R2 U2 F R2 F' U2 R2"],
  [3, "R2 U2 R' U' R U' R2"],
]

const OLL_ROWS: Row[] = [
  ['OLL 01', "R U2 R2 F R F' U2 R' F R F'"],
  ['OLL 02', "r U r' U2 R U2 R' U2 r U' r'"],
  ['OLL 03', "r' R2 U R' U r U2 r' U M'"],
  ['OLL 04', "M U' r U2 r' U' R U' R' M'"],
  ['OLL 05', "l' U2 L U L' U l"],
  ['OLL 06', "r U2 R' U' R U' r'"],
  ['OLL 07', "r U R' U R U2 r'"],
  ['OLL 08', "l' U' L U' L' U2 l"],
  ['OLL 09', "R U R' U' R' F R2 U R' U' F'"],
  ['OLL 10', "R U R' U R' F R F' R U2 R'"],
  ['OLL 11', "r U R' U R' F R F' R U2 r'"],
  ['OLL 12', "M' R' U' R U' R' U2 R U' R r'"],
  ['OLL 13', "F U R U' R2 F' R U R U' R'"],
  ['OLL 14', "R' F R U R' F' R F U' F'"],
  ['OLL 15', "l' U' l L' U' L U l' U l"],
  ['OLL 16', "r U r' R U R' U' r U' r'"],
  ['OLL 17', "R U R' U R' F R F' U2 R' F R F'"],
  ['OLL 18', "r U R' U R U2 r2 U' R U' R' U2 r"],
  ['OLL 19', "r' R U R U R' U' M' R' F R F'"],
  ['OLL 20', "r U R' U' M2 U R U' R' U' M'"],
  ['OLL 21', "R U2 R' U' R U R' U' R U' R'"],
  ['OLL 22', "R U2 R2 U' R2 U' R2 U2 R"],
  ['OLL 23', "R2 D' R U2 R' D R U2 R"],
  ['OLL 24', "r U R' U' r' F R F'"],
  ['OLL 25', "F' r U R' U' r' F R"],
  ['OLL 26', "R U2 R' U' R U' R'"],
  ['OLL 27', "R U R' U R U2 R'"],
  ['OLL 28', "r U R' U' r' R U R U' R'"],
  ['OLL 29', "R U R' U' R U' R' F' U' F R U R'"],
  ['OLL 30', "F R' F R2 U' R' U' R U R' F2"],
  ['OLL 31', "R' U' F U R U' R' F' R"],
  ['OLL 32', "L U F' U' L' U L F L'"],
  ['OLL 33', "R U R' U' R' F R F'"],
  ['OLL 34', "R U R2 U' R' F R U R U' F'"],
  ['OLL 35', "R U2 R2 F R F' R U2 R'"],
  ['OLL 36', "L' U' L U' L' U L U L F' L' F"],
  ['OLL 37', "F R U' R' U' R U R' F'"],
  ['OLL 38', "R U R' U R U' R' U' R' F R F'"],
  ['OLL 39', "L F' L' U' L U F U' L'"],
  ['OLL 40', "R' F R U R' U' F' U R"],
  ['OLL 41', "R U R' U R U2 R' F R U R' U' F'"],
  ['OLL 42', "R' U' R U' R' U2 R F R U R' U' F'"],
  ['OLL 43', "R' U' F' U F R"],
  ['OLL 44', "F U R U' R' F'"],
  ['OLL 45', "F R U R' U' F'"],
  ['OLL 46', "R' U' R' F R F' U R"],
  ['OLL 47', "R' U' R' F R F' R' F R F' U R"],
  ['OLL 48', "F R U R' U' R U R' U' F'"],
  ['OLL 49', "r U' r2 U r2 U r2 U' r"],
  ['OLL 50', "r' U r2 U' r2 U' r2 U r'"],
  ['OLL 51', "F U R U' R' U R U' R' F'"],
  ['OLL 52', "R U R' U R U' B U' B' R'"],
  ['OLL 53', "r' U' R U' R' U R U' R' U2 r"],
  ['OLL 54', "r U R' U R U' R' U R U2 r'"],
  ['OLL 55', "R U2 R2 U' R U' R' U2 F R F'"],
  ['OLL 56', "r U r' U R U' R' U R U' R' r U' r'"],
  ['OLL 57', "R U R' U' M' U R U' r'"],
]

const PLL_ROWS: Row[] = [
  ['Aa', "x R' U R' D2 R U' R' D2 R2 x'"],
  ['Ab', "x R2 D2 R U R' D2 R U' R x'"],
  ['E', "x' R U' R' D R U R' D' R U R' D R U' R' D' x"],
  ['F', "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R"],
  ['Ga', "R2 U R' U R' U' R U' R2 D U' R' U R D'"],
  ['Gb', "R' U' R U D' R2 U R' U R U' R U' R2 D"],
  ['Gc', "R2 U' R U' R U R' U R2 D' U R U' R' D"],
  ['Gd', "R U R' U' D R2 U' R U' R' U R' U R2 D'"],
  ['H', 'M2 U M2 U2 M2 U M2'],
  ['Ja', "x R2 F R F' R U2 r' U r U2 x'"],
  ['Jb', "R U R' F' R U R' U' R' F R2 U' R'"],
  ['Na', "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'"],
  ['Nb', "R' U R U' R' F' U' F R U R' F R' F' R U' R"],
  ['Ra', "R U' R' U' R U R D R' U' R D' R' U2 R'"],
  ['Rb', "R' U2 R U2 R' F R U R' U' R' F' R2"],
  ['T', "R U R' U' R' F R2 U' R' U' R U R' F'"],
  ['Ua', "R U' R U R U R U' R' U' R2"],
  ['Ub', "R2 U R U R' U' R' U' R' U R'"],
  ['V', "R' U R' U' y R' F' R2 U' R' U R' F R F"],
  ['Y', "F R U' R' U' R U R' F' R U R' U' R' F R F'"],
  ['Z', "M' U M2 U M2 U M' U2 M2"],
]

export const algs3x3: AlgCase[] = [
  ...cases('basic', 'F2L Intuitivo', BASIC_F2L),
  ...cases('basic', 'OLL · Cruz', BASIC_OLL_CROSS),
  ...cases('basic', 'OLL · OCLL', BASIC_OCLL),
  ...cases('basic', 'PLL · 2-Look', BASIC_PLL),
  ...F2L_ROWS.map(([type, alg], i) => mk(P, 'advanced', F2L_CATS[type], `F2L ${String(i + 1).padStart(2, '0')}`, alg)),
  ...cases('advanced', 'OLL', OLL_ROWS),
  ...cases('advanced', 'PLL', PLL_ROWS),
]
