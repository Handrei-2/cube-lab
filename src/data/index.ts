import type { AlgCase, Level, PuzzleId } from '../types/cube'
import { algs3x3 } from './3x3'
import { algs2x2, algs2x2Bld } from './2x2'
import { algsPyraminx, algsSkewb } from './skewb-pyraminx'
import { algsMegaminx, algsSq1 } from './megaminx-sq1'

export const ALGS: Record<PuzzleId, AlgCase[]> = {
  '3x3': algs3x3,
  '2x2': algs2x2,
  '2x2-bld': algs2x2Bld,
  skewb: algsSkewb,
  pyraminx: algsPyraminx,
  megaminx: algsMegaminx,
  sq1: algsSq1,
}

/** Conjuntos que ainda não passaram por verificação de estado (lista de referência). */
export const UNVERIFIED: PuzzleId[] = ['megaminx', 'sq1']

export const METHOD_LABEL: Record<PuzzleId, Record<Level, string>> = {
  '3x3': { basic: 'CFOP 2-Look', advanced: 'CFOP Completo' },
  '2x2': { basic: 'Ortega', advanced: 'CLL + EG-1' },
  '2x2-bld': { basic: 'Old Pochmann', advanced: 'Orozco' },
  skewb: { basic: "Sarah's Beginner", advanced: "Sarah's Intermediate" },
  pyraminx: { basic: 'LBL', advanced: 'L4E & WO' },
  megaminx: { basic: '4-Look LL', advanced: '2-Look LL' },
  sq1: { basic: 'Vandenbergh Simplificado', advanced: 'Vandenbergh Avançado' },
}

export const getAlgs = (puzzle: PuzzleId, level: Level): AlgCase[] => ALGS[puzzle].filter((a) => a.level === level)

export const getCategories = (puzzle: PuzzleId, level: Level): string[] => [...new Set(getAlgs(puzzle, level).map((a) => a.category))]

export const getAlgById = (id: string): AlgCase | undefined => {
  for (const list of Object.values(ALGS)) {
    const f = list.find((a) => a.id === id)
    if (f) return f
  }
  return undefined
}
