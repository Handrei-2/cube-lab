import type { SolveRecord } from '../types/cube'

/** Tempo efetivo em ms: +2 soma 2000, DNF vira Infinity. */
export const effective = (s: SolveRecord): number =>
  s.penalty === 'DNF' ? Infinity : s.timeMs + (s.penalty === '+2' ? 2000 : 0)

export function formatMs(ms: number | null, decimals = 2): string {
  if (ms === null) return '—'
  if (!Number.isFinite(ms)) return 'DNF'
  const total = Math.max(0, ms) / 1000
  const m = Math.floor(total / 60)
  const s = total - m * 60
  const sec = s.toFixed(decimals).padStart(decimals ? 3 + decimals : 2, '0')
  return m > 0 ? `${m}:${sec}` : s.toFixed(decimals)
}

export function formatSolve(s: SolveRecord): string {
  if (s.penalty === 'DNF') return 'DNF'
  return formatMs(effective(s)) + (s.penalty === '+2' ? '+' : '')
}

/** Média WCA das últimas n resoluções: descarta o melhor e o pior (DNF conta como pior). */
export function trimmedAverage(values: number[], n: number): number | null {
  if (values.length < n) return null
  const last = values.slice(-n)
  const sorted = [...last].sort((a, b) => a - b)
  const kept = sorted.slice(1, -1)
  if (kept.some((v) => !Number.isFinite(v))) return Infinity
  return kept.reduce((a, b) => a + b, 0) / kept.length
}

export interface Stats {
  count: number
  pb: number | null
  ao5: number | null
  ao12: number | null
  mean: number | null
}

export function computeStats(solves: SolveRecord[]): Stats {
  const values = solves.map(effective)
  const valid = values.filter((v) => Number.isFinite(v))
  return {
    count: solves.length,
    pb: valid.length ? Math.min(...valid) : null,
    ao5: trimmedAverage(values, 5),
    ao12: trimmedAverage(values, 12),
    mean: valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : null,
  }
}
