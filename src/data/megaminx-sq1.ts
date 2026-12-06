import { mk } from '../types/cube'
import type { AlgCase } from '../types/cube'

type Row = [string, string, string]

const MG = 'megaminx' as const
const SQ = 'sq1' as const

/*
 * ATENÇÃO: estes dois conjuntos são listas de REFERÊNCIA. Os movimentos são válidos
 * (parseiam no cubing.js), mas ao contrário de 3x3, 2x2, Skewb e Pyraminx eles NÃO
 * foram verificados por simulação de estado. Confira no player do modal e troque
 * pelos seus algoritmos preferidos quando necessário.
 */

/* ----------------------------- MEGAMINX ----------------------------- */

const MEGA_BASIC: Row[] = [
  ['Orientação de meios (EO)', 'Linha', "F R U R' U' F'"],
  ['Orientação de meios (EO)', 'L', "F U R U' R' F'"],
  ['Orientação de meios (EO)', 'Ponto', "F R U R' U' F' U2 F U R U' R' F'"],
  ['Orientação de cantos (CO)', 'Estrela · Sune', "R U R' U R U2 R'"],
  ['Orientação de cantos (CO)', 'Estrela · Anti-Sune', "R U2 R' U' R U' R'"],
  ['Orientação de cantos (CO)', 'Estrela · H', "R U R' U R U' R' U R U2 R'"],
  ['Orientação de cantos (CO)', 'Estrela · Pi', "R U2 R2 U' R2 U' R2 U2 R"],
  ['Orientação de cantos (CO)', 'Estrela · T', "R U R' U' R' F R F'"],
  ['Permutação de meios (EP)', 'U (horário)', "R U' R U R U R U' R' U' R2"],
  ['Permutação de meios (EP)', 'U (anti-horário)', "R2 U R U R' U' R' U' R' U R'"],
  ['Permutação de meios (EP)', 'Z', "R U' R U R U R U' R' U' R2 R2 U R U R' U' R' U' R' U R'"],
  ['Permutação de meios (EP)', 'H', "R U' R U R U R U' R' U' R2 U2 R2 U R U R' U' R' U' R' U R'"],
  ['Permutação de cantos (CP)', 'A', "R' F R' B2 R F' R' B2 R2"],
  ['Permutação de cantos (CP)', 'E', "R U R' F' R U R' U' R' F R2 U' R'"],
]

const MEGA_ADV: Row[] = [
  ['OLL (1 canto desorientado)', 'OLL 1 canto · Sune', "R U R' U R U2 R'"],
  ['OLL (1 canto desorientado)', 'OLL 1 canto · Anti-Sune', "R U2 R' U' R U' R'"],
  ['OLL (2 cantos desorientados)', 'OLL 2 cantos · Adjacentes', "R U R' U' R' F R F'"],
  ['OLL (2 cantos desorientados)', 'OLL 2 cantos · Diagonais', "F R' F' R U R U' R'"],
  ['OLL (2 cantos desorientados)', 'OLL 2 cantos · Oposição', "R U R' U R U' R' U R U2 R'"],
  ['PLL adaptada', 'J', "R U R' F' R U R' U' R' F R2 U' R'"],
  ['PLL adaptada', 'T', "R U R' U' R' F R2 U' R' U' R U R' F'"],
  ['PLL adaptada', 'Y', "F R U' R' U' R U R' F' R U R' U' R' F R F'"],
  ['PLL adaptada', 'F', "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R"],
  ['PLL adaptada', 'R', "R U' R' U' R U R D R' U' R D' R' U2 R'"],
  ['PLL adaptada', 'G', "R2 U R' U R' U' R U' R2 D U' R' U R D'"],
]

/* ----------------------------- SQUARE-1 ----------------------------- */

const SQ_BASIC: Row[] = [
  ['Cubeshape', 'Scallop-Kite', '(0,-1) / (-3,0) / (3,0) / (0,1) /'],
  ['Cubeshape', 'Shield-Square', '(-3,0) / (3,0) / (0,-3) / (0,3) /'],
  ['CO', 'Orientação de cantos', '(1,0) / (-1,-1) / (0,1) / (3,3) / (-3,0) /'],
  ['EO', 'Adj/Adj', '(3,0) / (-3,-1) / (0,1) / (3,0) /'],
  ['EO', 'Opp/Opp', '(0,3) / (-1,-3) / (1,0) / (0,3) /'],
  ['CP', 'J/J', '(1,0) / (-1,0) / (3,0) / (3,0) / (-3,0) /'],
  ['CP', 'N/N', '(0,-1) / (3,3) / (-3,-3) / (0,1) /'],
  ['EP', 'Adj/Adj', '(2,0) / (-2,0) / (1,-1) / (-1,1) /'],
  ['EP', 'Opp/Opp', '(0,2) / (0,-2) / (3,0) / (-3,0) /'],
  ['Paridade', 'Paridade', '(1,0) / (-1,-1) / (0,1) / (3,0) / (-3,0) / (0,-3) /'],
]

const SQ_ADV: Row[] = [
  ['Cubeshape', 'Fist', '(3,0) / (-3,0) / (0,3) / (0,-3) /'],
  ['Cubeshape', 'Barrel', '(0,3) / (-3,0) / (3,0) / (0,-3) /'],
  ['Cubeshape', 'Pawn', '(1,0) / (-1,0) / (0,1) / (0,-1) /'],
  ['Cubeshape', 'Muffin', '(3,3) / (-3,-3) / (0,3) / (0,-3) /'],
  ['Cubeshape', 'Shield', '(-3,0) / (3,0) / (0,-3) / (3,0) /'],
  ['Cubeshape', 'Star', '(0,-3) / (3,0) / (-3,3) / (0,-3) /'],
  ['CP', 'CP 1', '(1,0) / (-1,-1) / (3,0) / (-3,0) /'],
  ['CP', 'CP 2', '(0,1) / (-1,-1) / (0,3) / (0,-3) /'],
  ['CP', 'CP 3', '(2,0) / (-2,-1) / (3,0) / (-3,0) /'],
  ['CP', 'CP 4', '(0,2) / (-1,-2) / (0,3) / (0,-3) /'],
  ['CP', 'CP 5', '(1,0) / (-1,-2) / (3,3) / (-3,-3) /'],
  ['CP', 'CP 6', '(0,1) / (-2,-1) / (3,3) / (-3,-3) /'],
  ['CP', 'CP 7', '(3,0) / (-3,-1) / (3,0) / (-3,1) /'],
  ['CP', 'CP 8', '(0,3) / (-1,-3) / (0,3) / (1,-3) /'],
  ['EP', 'EP · Troca adjacente', '(3,0) / (-1,-3) / (1,0) / (-3,0) /'],
  ['EP', 'EP · Troca oposta', '(0,3) / (-3,-1) / (0,1) / (0,-3) /'],
  ['EP', 'EP · 3-ciclo', '(2,0) / (-2,-2) / (0,2) / (3,3) /'],
  ['EP', 'EP · Dupla troca', '(1,1) / (-1,-1) / (3,0) / (-3,0) /'],
  ['Paridade', 'Paridade adjacente rápida', '(1,0) / (-1,-1) / (0,1) / (-3,0) / (3,0) /'],
]

export const algsMegaminx: AlgCase[] = [
  ...MEGA_BASIC.map(([c, n, a]) => mk(MG, 'basic', c, n, a)),
  ...MEGA_ADV.map(([c, n, a]) => mk(MG, 'advanced', c, n, a)),
]

export const algsSq1: AlgCase[] = [
  ...SQ_BASIC.map(([c, n, a]) => mk(SQ, 'basic', c, n, a)),
  ...SQ_ADV.map(([c, n, a]) => mk(SQ, 'advanced', c, n, a)),
]
