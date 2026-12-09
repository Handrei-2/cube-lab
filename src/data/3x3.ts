import { mk } from '../types/cube'
import type { AlgCase, Level } from '../types/cube'

type Row = [string, string]

const P = '3x3' as const
const cases = (level: Level, category: string, rows: Row[], alts: Record<string, string[]> = {}): AlgCase[] =>
  rows.map(([name, alg]) => mk(P, level, category, name, alg, { alts: alts[name] }))

/** Variantes mais usadas, verificadas por simulação (resolvem o mesmo caso). */
const OLL_ALTS: Record<string, string[]> = {
  "OLL 02": [
    "r U r' U2 R U2 R' U2 r U' r'",
    "U' F R U R' U' F' f R U R' U' f'"
  ],
  "OLL 03": [
    "U' f R U R' U' f' U' F R U R' U' F'"
  ],
  "OLL 04": [
    "M U' r U2 r' U' R U' R' M'",
    "U' f R U R' U' f' U F R U R' U' F'"
  ],
  "OLL 05": [
    "R' F2 L F L' F R"
  ],
  "OLL 10": [
    "U' R U R' U R' F R F' R U2 R'"
  ],
  "OLL 11": [
    "r U R' U R' F R F' R U2 r'"
  ],
  "OLL 13": [
    "r U' r' U' r U r' F' U F"
  ],
  "OLL 15": [
    "U2 r' U' r R' U' R U r' U r"
  ],
  "OLL 17": [
    "U2 R U R' U R' F R F' U2 R' F R F'",
    "U2 U2 F R' F' R2 r' U R U' R' U' M'"
  ],
  "OLL 21": [
    "U R U2 R' U' R U R' U' R U' R'",
    "U F R U R' U' R U R' U' R U R' U' F'"
  ],
  "OLL 23": [
    "U2 R2 D' R U2 R' D R U2 R",
    "U2 U2 R2 D R' U2 R D' R' U2 R'"
  ],
  "OLL 25": [
    "U F' r U R' U' r' F R"
  ],
  "OLL 26": [
    "U L' U' L U' L' U2 L",
    "U' R' U' R U' R' U2 R"
  ],
  "OLL 29": [
    "R U R' U' R U' R' F' U' F R U R'"
  ],
  "OLL 30": [
    "U' F R' F R2 U' R' U' R U R' F2"
  ],
  "OLL 32": [
    "U2 S R U R' U' R' F R f'"
  ],
  "OLL 34": [
    "U R U R2 U' R' F R U R U' F'"
  ],
  "OLL 36": [
    "U2 R' U' R U' R' U R U R B' R' B"
  ],
  "OLL 37": [
    "F R U' R' U' R U R' F'"
  ],
  "OLL 39": [
    "U2 L F' L' U' L U F U' L'"
  ],
  "OLL 40": [
    "U2 R' F R U R' U' F' U R"
  ],
  "OLL 42": [
    "U' R' U' R U' R' U2 R F R U R' U' F'"
  ],
  "OLL 43": [
    "U' f' L' U' L U f"
  ],
  "OLL 44": [
    "U2 f R U R' U' f'"
  ],
  "OLL 47": [
    "U R' U' R' F R F' R' F R F' U R",
    "U F' L' U' L U L' U' L U F"
  ],
  "OLL 49": [
    "U2 R B' R2 F R2 B R2 F' R"
  ],
  "OLL 50": [
    "U2 r' U r2 U' r2 U' r2 U r'"
  ],
  "OLL 52": [
    "U2 R U R' U R U' B U' B' R'",
    "U2 U2 R' F' U' F U' R U R' U R"
  ],
  "OLL 53": [
    "U2 r' U' R U' R' U R U' R' U2 r"
  ],
  "OLL 55": [
    "U R U2 R2 U' R U' R' U2 F R F'",
    "U U R' F R U R U' R2 F' R2 U' R' U R U R'"
  ],
  "OLL 56": [
    "r U r' U R U' R' U R U' R' r U' r'",
    "F R U R' U' R F' r U R' U' r'"
  ],
  "OLL 57": [
    "R U R' U' r R' U R U' r'"
  ]
}

const PLL_ALTS: Record<string, string[]> = {
  "Ua": [
    "R U' R U R U R U' R' U' R2",
    "U2 R2 U' R' U' R U R U R U' R U2"
  ],
  "Ub": [
    "R2 U R U R' U' R' U' R' U R'",
    "U2 R' U R' U' R' U' R' U R U R2 U2"
  ],
  "H": [
    "R2 U2 R U2 R2 U2 R2 U2 R U2 R2"
  ],
  "Z": [
    "M' U M2 U M2 U M' U2 M2",
    "U' M2 U M2 U M' U2 M2 U2 M'"
  ],
  "Aa": [
    "U x R' U R' D2 R U' R' D2 R2 x' U'"
  ],
  "Ab": [
    "U x R2 D2 R U R' D2 R U' R x' U'"
  ],
  "E": [
    "x' R U' R' D R U R' D' R U R' D R U' R' D' x"
  ],
  "F": [
    "U R' U2 R' d' R' F' R2 U' R' U R' F R U' F U'"
  ],
  "Ja": [
    "U2 L' U' L F L' U' L U L F' L2 U L U'"
  ],
  "Ra": [
    "U R U2 R' U2 R B' R' U' R U R B R2 U"
  ],
  "Rb": [
    "U' R' U2 R U2 R' F R U R' U' R' F' R2 U'",
    "U' U R2 F R U R U' R' F' R U2 R' U2 R U U'"
  ],
  "V": [
    "U' R' U R' U' y R' F' R2 U' R' U R' F R F U",
    "U' R' U R' d' R' F' R2 U' R' U R' F R F U"
  ],
  "Na": [
    "z U R' D R2 U' R D' U R' D R2 U' R D' z' U'"
  ],
  "Nb": [
    "R' U R U' R' F' U' F R U R' F R' F' R U' R",
    "R' U L' U2 R U' L R' U L' U2 R U' L U' U2"
  ],
  "Ga": [
    "R2 U R' U R' U' R U' R2 D U' R' U R D'"
  ],
  "Gc": [
    "R2 U' R U' R U R' U R2 D' U R U' R' D",
    "U2 R2 F2 R U2 R U2 R' F R U R' U' R' F R2 U'"
  ]
}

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
  ['Aa', "x L2 D2 L' U' L D2 L' U L' x'"],
  ['Ab', "x L U' L D2 L' U L D2 L2 x'"],
  ['E', "x' L' U L D' L' U' L D L' U' L D' L' U L D x"],
  ['Ua', "M2 U M U2 M' U M2"],
  ['Ub', "M2 U' M U2 M' U' M2"],
  ['H', "M2 U M2 U2 M2 U M2"],
  ['Z', "M U M2 U M2 U M U2 M2"],
]

/* ----------------------------- AVANÇADO (CFOP completo) ----------------------------- */

const F2L_CATS = ['F2L · Par no slot', 'F2L · Canto no slot', 'F2L · Aresta no slot', 'F2L · Ambos na camada U']
const F2L_ROWS: Array<[number, string, string[]]> = [
  [0, "R F U R U' R' F' U' R'", ["F' U' R' F' U' F U R F"]],
  [0, "R U F R U R' U' F' R'", ["F' R' U' F' U F R U F"]],
  [0, "R2 U2 F R' F' U2 R' U2 R'", ["R U2 R U R' U R U2 R2", "F' U2 F' U2 R' F' R U2 F2", "F2 U2 F U F' U F U2 F"]],
  [0, "R2 U2 F R2 F' U2 R' U R'", ["R U' R U2 F R2 F' U2 R2", "F' U F' U2 R' F2 R U2 F2", "F2 U2 R' F2 R U2 F U' F"]],
  [0, "R2 U2 R' U' R U' R' U2 R'", ["R U2 R U2 F R F' U2 R2", "F2 U2 R' F R U2 F U2 F", "F' U2 F' U' F U' F' U2 F2"]],
  [1, "F' U F R U R'", ["U R U2 R' U2 R U R'", "U2 R U R' U' R U R'", "U R U2 R' U2 R U R' U"]],
  [1, "F' U F2 R' F' R", ["R U2 R' F' U2 F", "R U R' U F' U2 F", "R U R' U2 F' U F"]],
  [1, "F' U2 F R U2 R'", ["R U' R' U R U' R'", "R U' R' U2 R U2 R'", "R U' R' U R U' R' U"]],
  [1, "R U' R' F' U' F", ["R U' R' F' U' F U", "R U' R' F' U' F U'", "R U' R' F' U' F U2"]],
  [1, "F' U F U R U' R'", ["R' U' R2 U' R2 U2 R2 U R'", "F' U F U2 R U2 R'", "F' U' F U R U R'"]],
  [1, "R U' R' F R' F' R", ["R U R' U' F' U' F", "R U' R' U' F' U F", "R U' R' U2 F' U2 F"]],
  [2, "F' U2 F R U R'", ["F' U2 F R U R' U", "F' U2 F R U R' U'", "F' U2 F R U R' U2"]],
  [2, "F' U' F U R U' R'", ["F' U F U R U R'", "F' U' F U2 R U2 R'", "F' U F U R U R' U"]],
  [2, "R U R' F R' F' R", ["R U R' U' F' U F", "R U R' U2 F' U2 F", "R U' R' U' F' U' F"]],
  [2, "R U' R' U2 R U' R'", ["R U' R' U' R U2 R'", "R U' R' U' R U2 R' U", "R U' R' U' R U2 R' U'"]],
  [2, "R U2 R' U R U R'", ["R U2 R' U R U R' U", "R U2 R' U R U R' U'", "R U2 R' U R U R' U2"]],
  [2, "R2 U2 R2 U' R2 U' R2", ["R2 U2 R2 U' R2 U' R2 U", "R2 U2 R2 U' R2 U' R2 U'", "R2 U2 R2 U' R2 U' R2 U2"]],
  [3, "F' U F", ["F' U F U", "F' U F U'", "F' U F U2"]],
  [3, "F' U' F", ["F' U' F U", "F' U' F U'", "F' U' F U2"]],
  [3, "R U R'", ["R U R' U", "R U R' U'", "R U R' U2"]],
  [3, "R U' R'", ["R U' R' U", "R U' R' U'", "R U' R' U2"]],
  [3, "F' U' F R U R'", ["R U R' U R U' R'", "R U R' U2 R U2 R'", "R U R' U R U' R' U"]],
  [3, "F' U' F2 R' F' R", ["R U R' F' U' F", "R U R' F' U' F U", "R U R' F' U' F U'"]],
  [3, "F' U2 F2 R' F' R", ["R U' R' F' U2 F R U R'", "R U' R2 F R F' R U' R'", "F' U2 F2 R' F' R U"]],
  [3, "R U2 R2 F R F'", ["R U2 R' U R U' R'", "R U2 R' U2 R U2 R'", "R U2 R' U R U' R' U"]],
  [3, "F U2 F2 U' F2 U' F'", ["U' R U2 R' U F' U' F", "R' U' R F' U' R' U2 R F", "U' R U2 R' U F' U' F U"]],
  [3, "F' U F U' F' U' F", ["F U R U' R' F2 U' F", "F U R U' R' F2 U' F U", "F U R U' R' F2 U' F U'"]],
  [3, "F' U F U2 R U R'", ["R U' R U2 R2 U' R2 U' R2", "F' U F U2 R U R' U", "F' U F U2 R U R' U'"]],
  [3, "F' U' F U' F' U' F", ["R U R' U2 F' U' F", "R U R' U2 F' U' F U", "R U R' U2 F' U' F U'"]],
  [3, "F' U' F U2 F' U F", ["U F R' F' R U2 R U R'", "U R' F' U' F U R2 U' R'", "U' R' U' R F R' F' U R"]],
  [3, "F' U2 F U F' U' F", ["U2 F2 U2 R' F' R U2 F2", "R' F R F2 U2 F R U2 R'", "U2 F2 U2 R' F' R U2 F2 U"]],
  [3, "F' U2 F U' R U R'", ["U' R' U2 R2 U R2 U R", "R U2 R U R2 U R2 U2 R2", "U' R' U2 R2 U R2 U R U"]],
  [3, "F2 U2 F U F' U F2", ["F' R' U2 R U R' U R F", "R2 U2 F R' F' U2 R' U R'", "F2 U2 F U F' U F2 U"]],
  [3, "R U R' U2 R U' R'", ["R U R' U' R U2 R'", "R U R' U' R U2 R' U", "R U R' U' R U2 R' U'"]],
  [3, "R U' R' U R U R'", ["R U' R' U R U R' U", "R U' R' U R U R' U'", "R U' R' U R U R' U2"]],
  [3, "R U' R' U' R U R'", ["R U' R' U' R U R' U", "R U' R' U' R U R' U'", "R U' R' U' R U R' U2"]],
  [3, "R U' R' U2 F' U' F", ["R U' R' U2 F' U' F U", "R U' R' U2 F' U' F U'", "R U' R' U2 F' U' F U2"]],
  [3, "R U2 R' U' R U R'", ["R U2 R' U' R U R' U", "R U2 R' U' R U R' U'", "R U2 R' U' R U R' U2"]],
  [3, "R U2 R' U2 R U' R'", ["R U2 R' U' R U2 R'", "R U2 R' U' R U2 R' U", "R U2 R' U' R U2 R' U'"]],
  [3, "R2 U2 F R2 F' U2 R2", ["R2 U2 F R2 F' U2 R2 U", "R2 U2 F R2 F' U2 R2 U'", "R2 U2 F R2 F' U2 R2 U2"]],
  [3, "R2 U2 R' U' R U' R2", ["R2 U2 R' U' R U' R2 U", "R2 U2 R' U' R U' R2 U'", "R2 U2 R' U' R U' R2 U2"]],
]

const OLL_ROWS: Row[] = [
  ['OLL 01', "R U2 R2 F R F' U2 R' F R F'"],
  ['OLL 02', "L F L' U2 R U2 R' U2 L F' L'"],
  ['OLL 03', "r' R2 U R' U r U2 r' U M'"],
  ['OLL 04', "l L2 U' L U' l' U2 l U' M'"],
  ['OLL 05', "l' U2 L U L' U l"],
  ['OLL 06', "r U2 R' U' R U' r'"],
  ['OLL 07', "r U R' U R U2 r'"],
  ['OLL 08', "l' U' L U' L' U2 l"],
  ['OLL 09', "R U R' U' R' F R2 U R' U' F'"],
  ['OLL 10', "r R2 U2 R U R' U R U R r'"],
  ['OLL 11', "S' U2 R U R' U R U2 R' S"],
  ['OLL 12', "M' R' U' R U' R' U2 R U' R r'"],
  ['OLL 13', "F U R U' R2 F' R U R U' R'"],
  ['OLL 14', "R' F R U R' F' R F U' F'"],
  ['OLL 15', "l' U' l L' U' L U l' U l"],
  ['OLL 16', "r U r' R U R' U' r U' r'"],
  ['OLL 17', "F R' F' R2 r' U R U' R' U' M'"],
  ['OLL 18', "r U R' U R U2 r2 U' R U' R' U2 r"],
  ['OLL 19', "r' R U R U R' U' M' R' F R F'"],
  ['OLL 20', "r U R' U' M2 U R U' R' U' M'"],
  ['OLL 21', "R U R' U R U' R' U R U2 R'"],
  ['OLL 22', "R U2 R2 U' R2 U' R2 U2 R"],
  ['OLL 23', "R2 D R' U2 R D' R' U2 R'"],
  ['OLL 24', "r U R' U' r' F R F'"],
  ['OLL 25', "F R' F' r U R U' r'"],
  ['OLL 26', "R U2 R' U' R U' R'"],
  ['OLL 27', "R U R' U R U2 R'"],
  ['OLL 28', "r U R' U' r' R U R U' R'"],
  ['OLL 29', "l D l' U l D' l2 U l U' l' U' l"],
  ['OLL 30', "r' D' r U' r' D r2 U' r' U r U r'"],
  ['OLL 31', "R' U' F U R U' R' F' R"],
  ['OLL 32', "L U F' U' L' U L F L'"],
  ['OLL 33', "R U R' U' R' F R F'"],
  ['OLL 34', "f R f' U' r' U' R U M'"],
  ['OLL 35', "R U2 R2 F R F' R U2 R'"],
  ['OLL 36', "L' U' L U' L' U L U L F' L' F"],
  ['OLL 37', "F R' F' R U R U' R'"],
  ['OLL 38', "R U R' U R U' R' U' R' F R F'"],
  ['OLL 39', "f' L F L' U' L' U L S"],
  ['OLL 40', "f R' F' R U R U' R' S'"],
  ['OLL 41', "R U R' U R U2 R' F R U R' U' F'"],
  ['OLL 42', "R' F R F' R' F R F' R U R' U' R U R'"],
  ['OLL 43', "R' U' F' U F R"],
  ['OLL 44', "F U R U' R' F'"],
  ['OLL 45', "F R U R' U' F'"],
  ['OLL 46', "R' U' R' F R F' U R"],
  ['OLL 47', "F R' F' R U2 R U' R' U R U2 R'"],
  ['OLL 48', "F R U R' U' R U R' U' F'"],
  ['OLL 49', "r U' r2 U r2 U r2 U' r"],
  ['OLL 50', "l' U l2 U' l2 U' l2 U l'"],
  ['OLL 51', "F U R U' R' U R U' R' F'"],
  ['OLL 52', "R' F' U' F U' R U R' U R"],
  ['OLL 53', "l' U' L U' L' U L U' L' U2 l"],
  ['OLL 54', "r U R' U R U' R' U R U2 r'"],
  ['OLL 55', "R' F U R U' R2 F' R2 U R' U' R"],
  ['OLL 56', "r U r' U R U' R' U R U' M' U' r'"],
  ['OLL 57', "R U R' U' M' U R U' r'"],
]

const PLL_ROWS: Row[] = [
  ['Aa', "x L2 D2 L' U' L D2 L' U L' x'"],
  ['Ab', "x L U' L D2 L' U L D2 L2 x'"],
  ['E', "x' L' U L D' L' U' L D L' U' L D' L' U L D x"],
  ['F', "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R"],
  ['Ga', "R2 U R' U R' U' R U' R2 U' D R' U R D'"],
  ['Gb', "R' U' R U D' R2 U R' U R U' R U' R2 D"],
  ['Gc', "R2 U' R U' R U R' U R2 U D' R U' R' D"],
  ['Gd', "R U R' U' D R2 U' R U' R' U R' U R2 D'"],
  ['H', "M2 U M2 U2 M2 U M2"],
  ['Ja', "x R2 F R F' R U2 r' U r U2 x'"],
  ['Jb', "R U R' F' R U R' U' R' F R2 U' R'"],
  ['Na', "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'"],
  ['Nb', "r' D' F r U' r' F' D r2 U r' U' r' F r F'"],
  ['Ra', "R U' R' U' R U R D R' U' R D' R' U2 R'"],
  ['Rb', "R2 F R U R U' R' F' R U2 R' U2 R"],
  ['T', "R U R' U' R' F R2 U' R' U' R U R' F'"],
  ['Ua', "M2 U M U2 M' U M2"],
  ['Ub', "M2 U' M U2 M' U' M2"],
  ['V', "R U' R U R' D R D' R U' D R2 U R2 D' R2"],
  ['Y', "F R U' R' U' R U R' F' R U R' U' R' F R F'"],
  ['Z', "M U M2 U M2 U M U2 M2"],
]

export const algs3x3: AlgCase[] = [
  ...cases('basic', 'F2L Intuitivo', BASIC_F2L),
  ...cases('basic', 'OLL · Cruz', BASIC_OLL_CROSS),
  ...cases('basic', 'OLL · OCLL', BASIC_OCLL),
  ...cases('basic', 'PLL · 2-Look', BASIC_PLL, PLL_ALTS),
  ...F2L_ROWS.map(([type, alg, alts], i) => mk(P, 'advanced', F2L_CATS[type], `F2L ${String(i + 1).padStart(2, '0')}`, alg, { alts })),
  ...cases('advanced', 'OLL', OLL_ROWS, OLL_ALTS),
  ...cases('advanced', 'PLL', PLL_ROWS, PLL_ALTS),
]
