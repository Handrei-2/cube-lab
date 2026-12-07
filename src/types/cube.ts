import type { DetailedHTMLProps, HTMLAttributes } from 'react'

export type PuzzleId = '3x3' | '2x2' | '2x2-bld' | 'skewb' | 'pyraminx' | 'megaminx' | 'sq1'
export type Level = 'basic' | 'advanced'
export type Penalty = 'none' | '+2' | 'DNF'
export type Hand = 'R' | 'L' | 'Both'
export type DrillMode = 'exec' | 'trigger' | 'combo' | 'bld'

export interface PuzzleMeta {
  id: PuzzleId
  label: string
  /** id do evento para randomScrambleForEvent */
  event: string
  /** valor do atributo `puzzle` do <twisty-player> */
  twisty: string
}

export const PUZZLES: PuzzleMeta[] = [
  { id: '3x3', label: '3x3', event: '333', twisty: '3x3x3' },
  { id: '2x2', label: '2x2', event: '222', twisty: '2x2x2' },
  { id: '2x2-bld', label: '2x2 BLD', event: '222', twisty: '2x2x2' },
  { id: 'skewb', label: 'Skewb', event: 'skewb', twisty: 'skewb' },
  { id: 'pyraminx', label: 'Pyraminx', event: 'pyram', twisty: 'pyraminx' },
  { id: 'megaminx', label: 'Megaminx', event: 'minx', twisty: 'megaminx' },
  { id: 'sq1', label: 'Square-1', event: 'sq1', twisty: 'square1' },
]

export const puzzleMeta = (id: PuzzleId): PuzzleMeta => PUZZLES.find((p) => p.id === id) ?? PUZZLES[0]

export interface SolveRecord {
  id: string
  puzzle: PuzzleId
  timeMs: number
  /** tempo de memorização (apenas 2x2-bld) */
  memoMs?: number
  penalty: Penalty
  scramble: string
  date: number
}

export interface Fingertrick {
  move: string
  hand: Hand
  finger: string
  note: string
}

export interface AlgCase {
  id: string
  puzzle: PuzzleId
  level: Level
  category: string
  name: string
  alg: string
  altAlg?: string
  /** variantes extras mais usadas (resolvem o mesmo caso) */
  altAlgs?: string[]
  setupAlg?: string
  homeGrip: string
  triggers: string[]
  fingertricks: Fingertrick[]
}

export interface DrillRecord {
  id: string
  mode: DrillMode
  puzzle: PuzzleId
  /** chave do recorde: id do caso, nome do trigger, combo ou "bld-N" */
  label: string
  timeMs: number
  tps?: number
  bpm?: number
  reps?: number
  memoMs?: number
  ok?: boolean
  date: number
}

type TwistyProps = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  puzzle?: string
  alg?: string
  'experimental-setup-alg'?: string
  'experimental-setup-anchor'?: string
  'experimental-stickering'?: string
  visualization?: string
  'control-panel'?: string
  background?: string
  'hint-facelets'?: string
}

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'twisty-player': TwistyProps
    }
  }
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'twisty-player': TwistyProps
    }
  }
}

/* ------------------------------------------------------------------ */
/* Helpers de notação                                                  */
/* ------------------------------------------------------------------ */

export function parseMoves(alg: string): string[] {
  return alg.match(/\(-?\d+,\s*-?\d+\)|\/|[^\s()/]+/g) ?? []
}

export function invertMove(m: string): string {
  if (m === '/') return m
  const sq = m.match(/^\((-?\d+),\s*(-?\d+)\)$/)
  if (sq) return `(${-Number(sq[1]) || 0},${-Number(sq[2]) || 0})`
  if (m.endsWith('++')) return m.slice(0, -2) + '--'
  if (m.endsWith('--')) return m.slice(0, -2) + '++'
  if (m.endsWith("2'")) return m.slice(0, -1)
  if (m.endsWith("'")) return m.slice(0, -1)
  if (m.endsWith('2')) return m
  return m + "'"
}

export function invertAlg(alg: string): string {
  return parseMoves(alg).reverse().map(invertMove).join(' ')
}

export function countTurns(alg: string): number {
  return parseMoves(alg).filter((m) => !/^[xyz](2|')?$/.test(m)).length
}

/** Todas as variantes de um caso: principal, extras e a alternativa antiga. */
export function algVariants(c: AlgCase): string[] {
  return [...new Set([c.alg, ...(c.altAlgs ?? []), ...(c.altAlg ? [c.altAlg] : [])])]
}

/** Cubos 3x3/2x2 são exibidos no padrão amarelo em cima, branco embaixo (rotação z2). */
export function caseSetup(c: { puzzle: PuzzleId; alg: string }): string {
  const base = invertAlg(c.alg)
  return c.puzzle === '3x3' || c.puzzle === '2x2' || c.puzzle === '2x2-bld' ? `z2 ${base}` : base
}

export const slug = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/* ------------------------------------------------------------------ */
/* Fingertricks (convenção de pegada padrão por puzzle)                */
/* ------------------------------------------------------------------ */

type FT = [Hand, string, string]

const CUBE_FT: Record<string, [FT, FT, FT]> = {
  R: [
    ['R', 'Punho', 'Flick do punho direito empurra a face R para cima'],
    ['R', 'Indicador', 'Indicador direito puxa a face R para baixo'],
    ['R', 'Punho + indicador', 'Flick do punho seguido de puxada do indicador'],
  ],
  U: [
    ['R', 'Indicador', 'Indicador direito empurra U da direita para a esquerda'],
    ['L', 'Indicador', 'Indicador esquerdo empurra U da esquerda para a direita'],
    ['R', 'Indicador', 'Dois flicks seguidos do indicador direito'],
  ],
  L: [
    ['L', 'Anelar', 'Anelar esquerdo puxa a face L para baixo'],
    ['L', 'Punho', 'Flick do punho esquerdo empurra a face L para cima'],
    ['L', 'Anelar + punho', 'Puxada do anelar seguida de flick do punho'],
  ],
  F: [
    ['R', 'Indicador', 'Indicador direito empurra a face F no sentido horário'],
    ['R', 'Polegar', 'Polegar direito empurra a face F no sentido anti-horário'],
    ['R', 'Indicador + polegar', 'Indicador seguido do polegar direito'],
  ],
  D: [
    ['R', 'Anelar', 'Anelar direito puxa a face D para frente'],
    ['R', 'Anelar', 'Anelar direito empurra a face D para trás'],
    ['R', 'Anelar', 'Dois puxões seguidos do anelar direito'],
  ],
  B: [
    ['L', 'Polegar', 'Polegar esquerdo empurra a face B (regrip curto)'],
    ['L', 'Indicador', 'Indicador esquerdo empurra a face B'],
    ['Both', 'Ambas', 'Dois giros de B com regrip'],
  ],
  M: [
    ['L', 'Anelar', 'Anelar esquerdo puxa a camada M para baixo'],
    ['L', 'Indicador', 'Indicador esquerdo empurra a camada M para cima'],
    ['Both', 'Anelares', 'Dois puxões do anelar esquerdo (M2)'],
  ],
  S: [
    ['Both', 'Indicadores', 'Gire a camada S entre F e B'],
    ['Both', 'Indicadores', 'Gire a camada S entre F e B (sentido inverso)'],
    ['Both', 'Indicadores', 'Gire a camada S duas vezes'],
  ],
  E: [
    ['Both', 'Anelares', 'Gire a camada E entre U e D'],
    ['Both', 'Anelares', 'Gire a camada E entre U e D (sentido inverso)'],
    ['Both', 'Anelares', 'Gire a camada E duas vezes'],
  ],
  r: [
    ['R', 'Punho + médio', 'Flick do punho com o médio acompanhando a camada M'],
    ['R', 'Indicador + médio', 'Indicador e médio puxam r para baixo'],
    ['R', 'Punho + médio', 'Dois flicks de punho com o médio'],
  ],
  l: [
    ['L', 'Anelar + médio', 'Anelar e médio esquerdos puxam l para baixo'],
    ['L', 'Punho + médio', 'Flick do punho esquerdo com o médio'],
    ['L', 'Anelar + médio', 'Dois puxões de l'],
  ],
  u: [
    ['R', 'Indicador + médio', 'Indicador e médio direitos empurram u'],
    ['L', 'Indicador + médio', 'Indicador e médio esquerdos empurram u'],
    ['R', 'Indicador + médio', 'Dois flicks de u'],
  ],
  d: [
    ['R', 'Anelar + médio', 'Anelar e médio direitos puxam d'],
    ['R', 'Anelar + médio', 'Anelar e médio direitos empurram d'],
    ['R', 'Anelar + médio', 'Dois puxões de d'],
  ],
  f: [
    ['R', 'Indicador + médio', 'Indicador e médio direitos empurram f'],
    ['R', 'Polegar + indicador', 'Polegar e indicador direitos empurram f no sentido inverso'],
    ['R', 'Indicador + médio', 'Dois giros de f'],
  ],
  b: [
    ['L', 'Polegar + indicador', 'Polegar e indicador esquerdos giram b'],
    ['L', 'Polegar + indicador', 'Polegar e indicador esquerdos giram b (inverso)'],
    ['Both', 'Ambas', 'Dois giros de b com regrip'],
  ],
  x: [
    ['Both', 'Ambas as mãos', 'Rotação do cubo no eixo R'],
    ['Both', 'Ambas as mãos', 'Rotação do cubo no eixo R (inverso)'],
    ['Both', 'Ambas as mãos', 'Rotação do cubo 180° no eixo R'],
  ],
  y: [
    ['Both', 'Ambas as mãos', 'Rotação do cubo no eixo U'],
    ['Both', 'Ambas as mãos', 'Rotação do cubo no eixo U (inverso)'],
    ['Both', 'Ambas as mãos', 'Rotação do cubo 180° no eixo U'],
  ],
  z: [
    ['Both', 'Ambas as mãos', 'Rotação do cubo no eixo F'],
    ['Both', 'Ambas as mãos', 'Rotação do cubo no eixo F (inverso)'],
    ['Both', 'Ambas as mãos', 'Rotação do cubo 180° no eixo F'],
  ],
}

const SKEWB_FT: Record<string, FT> = {
  R: ['R', 'Indicador', 'Indicador direito gira o canto R'],
  L: ['L', 'Indicador', 'Indicador esquerdo gira o canto L'],
  U: ['R', 'Polegar', 'Polegar direito gira o canto U'],
  B: ['L', 'Polegar', 'Polegar esquerdo gira o canto B'],
}

const PYRA_FT: Record<string, FT> = {
  R: ['R', 'Indicador', 'Indicador direito gira a camada R'],
  L: ['L', 'Indicador', 'Indicador esquerdo gira a camada L'],
  U: ['R', 'Polegar', 'Polegar direito gira a camada U'],
  B: ['L', 'Polegar', 'Polegar esquerdo gira a camada B'],
  r: ['R', 'Indicador', 'Indicador direito gira apenas a ponta r'],
  l: ['L', 'Indicador', 'Indicador esquerdo gira apenas a ponta l'],
  u: ['R', 'Polegar', 'Polegar direito gira apenas a ponta u'],
  b: ['L', 'Polegar', 'Polegar esquerdo gira apenas a ponta b'],
}

function megaminxFT(base: string, token: string): FT {
  const plus = token.endsWith('++') ? '++' : token.endsWith('--') ? '--' : ''
  if (plus && base === 'R') return ['R', 'Indicador + médio', `Empurre a face R ${plus === '++' ? 'para baixo' : 'para cima'} (2/5 de volta)`]
  if (plus && base === 'D') return ['R', 'Anelar + médio', `Gire a face D ${plus === '++' ? 'para frente' : 'para trás'} (2/5 de volta)`]
  if (base === 'U') return [token.includes("'") ? 'L' : 'R', 'Indicador', `Flick do indicador gira a face U (${token.includes('2') ? '2/5' : '1/5'} de volta)`]
  return ['Both', 'Ambas as mãos', `Gire a face ${base}`]
}

function sq1FT(token: string): FT {
  if (token === '/') return ['Both', 'Polegar direito + indicador esquerdo', 'Gire a fatia (slice) para trocar as metades direita e esquerda']
  const m = token.match(/^\((-?\d+),\s*(-?\d+)\)$/)
  if (!m) return ['Both', 'Ambas as mãos', 'Execute o movimento']
  const a = Number(m[1])
  const b = Number(m[2])
  const note = `Gire a camada de cima ${a} e a de baixo ${b} (passos de 30°)`
  if (a !== 0 && b === 0) return ['R', 'Indicador direito', note]
  if (a === 0 && b !== 0) return ['L', 'Indicador esquerdo', note]
  return ['Both', 'Indicadores', note]
}

export function buildFingertricks(puzzle: PuzzleId, alg: string): Fingertrick[] {
  return parseMoves(alg).map((move) => {
    let t: FT
    if (puzzle === 'sq1') {
      t = sq1FT(move)
    } else if (puzzle === 'megaminx') {
      t = megaminxFT(move.replace(/(\+\+|--|2|')+$/, ''), move)
    } else if (puzzle === 'skewb') {
      const base = move.replace(/['2]+$/, '')
      t = SKEWB_FT[base] ?? ['Both', 'Ambas as mãos', `Gire ${base}`]
    } else if (puzzle === 'pyraminx') {
      const base = move.replace(/['2]+$/, '')
      t = PYRA_FT[base] ?? ['Both', 'Ambas as mãos', `Gire ${base}`]
    } else {
      let base = move.replace(/['2]+$/, '')
      if (/^[RLUDFB]w$/.test(base)) base = base[0].toLowerCase()
      const variants = CUBE_FT[base]
      const kind = /2'?$/.test(move) ? 2 : move.endsWith("'") ? 1 : 0
      t = variants ? variants[kind] : ['Both', 'Ambas as mãos', `Execute ${move}`]
    }
    return { move, hand: t[0], finger: t[1], note: t[2] }
  })
}

/* ------------------------------------------------------------------ */
/* Triggers & pegada inicial                                           */
/* ------------------------------------------------------------------ */

const TRIGGERS: Array<[string, string]> = [
  ["R U R' U'", 'Sexy Move'],
  ["U R U' R'", 'Sexy Move (invertido)'],
  ["R' F R F'", 'Sledgehammer'],
  ["F R' F' R", 'Hedge Slammer'],
  ["R U R' U R U2 R'", 'Sune'],
  ["R U2 R' U' R U' R'", 'Anti-Sune'],
  ["F R U R' U' F'", 'F-Trigger'],
  ["R U R'", 'Inserção R U R\''],
  ["R' U' R", "Inserção R' U' R"],
  ["L' U' L", "Inserção L' U' L"],
  ["R U2 R'", "R U2 R'"],
  ["R' L R L'", 'Sledgehammer (Skewb)'],
  ["L R' L' R", 'Hedge Slammer (Skewb)'],
  ['R++ D++', 'R++ D++'],
  ['R-- D--', 'R-- D--'],
]

export function detectTriggers(puzzle: PuzzleId, alg: string): string[] {
  const norm = ` ${parseMoves(alg).join(' ')} `
  const found: string[] = []
  for (const [pat, name] of TRIGGERS) {
    if (norm.includes(` ${pat} `) || norm.includes(` ${pat}`)) {
      if (puzzle === 'skewb' && !name.includes('Skewb') && /[FD]/.test(pat)) continue
      if (puzzle !== 'skewb' && name.includes('Skewb')) continue
      if (!found.includes(name)) found.push(name)
    }
  }
  return found.slice(0, 4)
}

export const HOME_GRIP: Record<PuzzleId, string> = {
  '3x3': 'Face F à frente, U em cima. Polegar direito na face F, indicadores sobre U, dedos direitos atrás de R e esquerdos atrás de L.',
  '2x2': 'Face F à frente, U em cima. Polegar direito na face F, indicadores sobre U, mão esquerda segura L por trás.',
  '2x2-bld': 'Pegada de 2x2: polegar direito em F, indicadores sobre U. Buffer UBL (Speffz A) no canto superior traseiro esquerdo.',
  skewb: 'Segure o Skewb pelos centros: esquerda em L e B, direita em R e U, polegares livres para girar os cantos.',
  pyraminx: 'Pirâmide com a ponta U para cima: mão esquerda segura L/B, direita segura R/U; polegares nas pontas.',
  megaminx: 'Mão esquerda segura a face de baixo; direita em R/U. Polegar direito sobre a face U, indicador e médio na face R.',
  sq1: 'Fatia (slice) na vertical: mão esquerda segura a metade esquerda, direita a metade direita, polegar direito pronto para o slice.',
}

export interface MkOptions {
  alt?: string
  alts?: string[]
  setup?: string
  grip?: string
  triggers?: string[]
}

export function mk(
  puzzle: PuzzleId,
  level: Level,
  category: string,
  name: string,
  alg: string,
  opts: MkOptions = {},
): AlgCase {
  return {
    id: `${puzzle}:${level}:${slug(category)}:${slug(name)}`,
    puzzle,
    level,
    category,
    name,
    alg,
    altAlg: opts.alt,
    altAlgs: opts.alts && opts.alts.length ? opts.alts : undefined,
    setupAlg: opts.setup,
    homeGrip: opts.grip ?? HOME_GRIP[puzzle],
    triggers: opts.triggers ?? detectTriggers(puzzle, alg),
    fingertricks: buildFingertricks(puzzle, alg),
  }
}
