import { mk } from '../types/cube'
import type { AlgCase } from '../types/cube'

type Row = [string, string, string]

const SK = 'skewb' as const
const PY = 'pyraminx' as const

/* Skewb: cantos e centros com o resto do puzzle resolvido */
const SKEWB_BASIC: Row[] = [
  ["Orientação de cantos", "Sledgehammer", "R' L R L'"],
  ["Orientação de cantos", "Hedge Slammer", "L R' L' R"],
  ["Orientação de cantos", "Pi (2 cw + 2 ccw)", "B L R L B' R' L' R'"],
  ["Orientação de cantos", "Peanut (3 cw + 3 ccw)", "L B U' B' R' U R' L' R'"],
  ["Orientação de cantos", "Twist de 3 cantos (horário)", "U L R' U L R' U L R'"],
  ["Orientação de cantos", "Twist de 3 cantos (anti-horário)", "B' L' B' R' B' L' R' L' R'"],
  ["Orientação de cantos", "Twist de 6 cantos (horário)", "B' R' B' R' B' R'"],
  ["Orientação de cantos", "Twist de 6 cantos (anti-horário)", "B R B R B R"],
  ["Permutação de centros", "U-Perm (3-ciclo de centros)", "U B L' B' L R L' R'"],
  ["Permutação de centros", "Z-Perm (2 trocas de centros)", "B' L B R L R' L' R'"],
  ["Permutação de centros", "H-Perm (dois 3-ciclos de centros)", "B L R U B' R U' R' L' R'"],
]

const SKEWB_ADV: Row[] = [
  ['Última camada direta', "Twist 3 horário + U-Perm", "B L' R B' R' U R' L' R'"],
  ['Última camada direta', "Twist 3 anti-horário + U-Perm", "B R B' L' R' L R' L' R'"],
  ['Última camada direta', "Twist 3 horário + Z-Perm", "U L U' L R L R'"],
  ['Última camada direta', "Twist 3 anti-horário + Z-Perm", "B U' B' L R' L' R'"],
  ['Última camada direta', "Twist 6 horário + Z-Perm", "U L R U L R"],
  ['Última camada direta', "Twist 6 horário + U-Perm", "U L' R' L U R L' R'"],
  ['Última camada direta', "Twist 6 anti-horário + U-Perm", "L U B R B' R' L' R'"],
  ['Última camada direta', "Peanut + U-Perm", "B L R' L' B' L' R'"],
]

/* Pyraminx: LBL (3 arestas da última camada) e L4E */
const PYRA_BASIC: Row[] = [
  ['Última camada LBL', "Sune", "L U R U' R' L'"],
  ['Última camada LBL', "Anti-Sune", "L R U R' U' L'"],
  ['Última camada LBL', "Right Insert", "L U' L' U' L U' L'"],
  ['Última camada LBL', "Left Insert", "L U L' U L U L'"],
  ['Última camada LBL', "Flip", "L U' R U R' U L' U'"],
]

const PYRA_ADV: Row[] = [
  ['L4E', "L4E 1", "R U R' U'"],
  ['L4E', "L4E 2", "L' U L U'"],
  ['L4E', "L4E 3", "L' U' L U"],
  ['L4E', "L4E 4", "L R' L' R"],
  ['L4E', "L4E 5", "R' L R L'"],
  ['L4E', "L4E 6", "R' B' R' B R'"],
  ['L4E', "L4E 7", "L' B L' B' L'"],
  ['L4E', "L4E 8", "L' B' U' B L U"],
  ['WO / Oka (centros)', "WO 1", "L' U L' U' L' U L' U'"],
  ['WO / Oka (centros)', "WO 2", "L U L U' L U L U'"],
  ['WO / Oka (centros)', "WO 3", "R' U R' U' R' U R' U'"],
  ['WO / Oka (centros)', "WO 4", "B U' L U B' U R' U'"],
  ['WO / Oka (centros)', "WO 5", "R U R U' R U R U'"],
  ['WO / Oka (centros)', "WO 6", "B U' L' U B' U R U'"],
]

export const algsSkewb: AlgCase[] = [
  ...SKEWB_BASIC.map(([c, n, a]) => mk(SK, 'basic', c, n, a)),
  ...SKEWB_ADV.map(([c, n, a]) => mk(SK, 'advanced', c, n, a)),
]

export const algsPyraminx: AlgCase[] = [
  ...PYRA_BASIC.map(([c, n, a]) => mk(PY, 'basic', c, n, a)),
  ...PYRA_ADV.map(([c, n, a]) => mk(PY, 'advanced', c, n, a)),
]
