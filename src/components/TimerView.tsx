import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { randomScrambleForEvent } from 'cubing/scramble'
import 'cubing/twisty'
import { puzzleMeta } from '../types/cube'
import type { Penalty, PuzzleId, SolveRecord } from '../types/cube'
import { computeStats, formatMs, formatSolve } from '../utils/stats'
import { beep } from '../utils/audio'

type Phase = 'idle' | 'inspection' | 'running' | 'memo' | 'exec' | 'judge'
type Held = 'none' | 'holding' | 'ready'

interface Props {
  puzzle: PuzzleId
  solves: SolveRecord[]
  setSolves: Dispatch<SetStateAction<SolveRecord[]>>
}

interface Pending {
  timeMs: number
  memoMs: number
  penalty: Penalty
  scramble: string
}

const AXES = ['x', 'y', 'z']
const MODS = ['', "'", '2']
const rnd = (n: number) => Math.floor(Math.random() * n)

async function makeScramble(puzzle: PuzzleId): Promise<string> {
  const alg = (await randomScrambleForEvent(puzzleMeta(puzzle).event)).toString()
  if (puzzle !== '2x2-bld') return alg
  const axes = [...AXES].sort(() => Math.random() - 0.5).slice(0, 1 + rnd(2))
  return `${alg} ${axes.map((a) => a + MODS[rnd(3)]).join(' ')}`
}

const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

const btn =
  'rounded-md border border-line bg-raise px-3 py-1.5 text-sm text-ink transition-colors hover:border-zinc-500 disabled:hover:border-line'
const btnOn = 'rounded-md border border-accent bg-accent/10 px-3 py-1.5 text-sm text-accent'

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-panel px-4 py-3">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 font-mono text-xl tabular-nums">{value}</div>
    </div>
  )
}

export default function TimerView({ puzzle, solves, setSolves }: Props) {
  const meta = puzzleMeta(puzzle)
  const isBld = puzzle === '2x2-bld'

  const [scramble, setScramble] = useState('')
  const [nonce, setNonce] = useState(0)
  const [view, setView] = useState<'2D' | '3D'>('3D')
  const [inspection, setInspection] = useState(false)
  const [phase, setPhase] = useState<Phase>('idle')
  const [held, setHeld] = useState<Held>('none')
  const [display, setDisplay] = useState(0)
  const [memoMs, setMemoMs] = useState<number | null>(null)
  const [inspEl, setInspEl] = useState(0)
  const [pending, setPending] = useState<Pending | null>(null)
  const [selected, setSelected] = useState<string | null>(null)

  const m = useRef({
    phase: 'idle' as Phase,
    held: false,
    readyAt: 0,
    start: 0,
    inspStart: 0,
    raf: 0,
    holdTimer: 0,
    memo: 0,
    inspPenalty: 'none' as Penalty,
    a8: false,
    a12: false,
    scramble: '',
    puzzle,
    inspection: false,
  })
  const tickRef = useRef<() => void>(() => {})

  useEffect(() => {
    m.current.scramble = scramble
    m.current.puzzle = puzzle
    m.current.inspection = inspection
  })

  useEffect(() => {
    let alive = true
    setScramble('')
    makeScramble(puzzle).then((s) => {
      if (alive) setScramble(s)
    })
    return () => {
      alive = false
    }
  }, [puzzle, nonce])

  const go = useCallback((p: Phase) => {
    m.current.phase = p
    setPhase(p)
  }, [])

  const save = useCallback(
    (timeMs: number, memo: number | undefined, penalty: Penalty, scr?: string) => {
      const rec: SolveRecord = {
        id: uid(),
        puzzle: m.current.puzzle,
        timeMs: Math.round(timeMs),
        memoMs: memo !== undefined ? Math.round(memo) : undefined,
        penalty,
        scramble: scr ?? m.current.scramble,
        date: Date.now(),
      }
      setSolves((prev) => [...prev, rec])
      setNonce((n) => n + 1)
    },
    [setSolves],
  )

  useEffect(() => {
    tickRef.current = () => {
      const s = m.current
      const now = performance.now()
      if (s.phase === 'running' || s.phase === 'memo' || s.phase === 'exec') {
        setDisplay(now - s.start)
      } else if (s.phase === 'inspection') {
        const el = (now - s.inspStart) / 1000
        setInspEl(el)
        if (el >= 8 && !s.a8) {
          s.a8 = true
          beep(660, 140)
        }
        if (el >= 12 && !s.a12) {
          s.a12 = true
          beep(990, 220)
        }
        if (el >= 17) {
          go('idle')
          setInspEl(0)
          save(0, undefined, 'DNF')
          return
        }
      } else {
        return
      }
      s.raf = requestAnimationFrame(() => tickRef.current())
    }
  }, [go, save])

  const startInspection = useCallback(() => {
    const s = m.current
    s.inspStart = performance.now()
    s.a8 = false
    s.a12 = false
    setInspEl(0)
    setDisplay(0)
    setMemoMs(null)
    go('inspection')
    cancelAnimationFrame(s.raf)
    s.raf = requestAnimationFrame(() => tickRef.current())
  }, [go])

  const startTimer = useCallback(() => {
    const s = m.current
    const now = performance.now()
    s.inspPenalty = s.phase === 'inspection' && (now - s.inspStart) / 1000 > 15 ? '+2' : 'none'
    cancelAnimationFrame(s.raf)
    s.start = now
    s.memo = 0
    setMemoMs(null)
    setDisplay(0)
    go(s.puzzle === '2x2-bld' ? 'memo' : 'running')
    s.raf = requestAnimationFrame(() => tickRef.current())
  }, [go])

  const cancel = useCallback(() => {
    const s = m.current
    if (s.phase === 'idle' || s.phase === 'judge') return
    cancelAnimationFrame(s.raf)
    go('idle')
    setDisplay(0)
    setMemoMs(null)
    setInspEl(0)
  }, [go])

  const press = useCallback(() => {
    const s = m.current
    if (s.held) return
    const now = performance.now()
    if (s.phase === 'running') {
      const t = now - s.start
      cancelAnimationFrame(s.raf)
      setDisplay(t)
      go('idle')
      save(t, undefined, s.inspPenalty)
      return
    }
    if (s.phase === 'memo') {
      s.memo = now - s.start
      setMemoMs(s.memo)
      go('exec')
      return
    }
    if (s.phase === 'exec') {
      const t = now - s.start
      cancelAnimationFrame(s.raf)
      setDisplay(t)
      setPending({ timeMs: t, memoMs: s.memo, penalty: s.inspPenalty, scramble: s.scramble })
      go('judge')
      return
    }
    if (s.phase === 'judge') return
    s.held = true
    s.readyAt = now + 300
    setHeld('holding')
    window.clearTimeout(s.holdTimer)
    s.holdTimer = window.setTimeout(() => {
      if (s.held) setHeld('ready')
    }, 300)
  }, [go, save])

  const release = useCallback(() => {
    const s = m.current
    if (!s.held) return
    s.held = false
    window.clearTimeout(s.holdTimer)
    setHeld('none')
    if (performance.now() < s.readyAt) return
    if (s.phase === 'idle' && s.inspection) startInspection()
    else startTimer()
  }, [startInspection, startTimer])

  useEffect(() => {
    const typing = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      return !!t && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)
    }
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !typing(e)) {
        e.preventDefault()
        if (!e.repeat) press()
      } else if (e.code === 'Escape' && !typing(e)) {
        cancel()
      }
    }
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !typing(e)) {
        e.preventDefault()
        release()
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    const state = m.current
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      cancelAnimationFrame(state.raf)
      window.clearTimeout(state.holdTimer)
    }
  }, [press, release, cancel])

  // trocar de modalidade durante uma tentativa descarta o tempo em andamento
  useEffect(() => {
    cancelAnimationFrame(m.current.raf)
    m.current.phase = 'idle'
    setPhase('idle')
    setDisplay(0)
    setMemoMs(null)
    setPending(null)
    setSelected(null)
  }, [puzzle])

  const judge = (ok: boolean) => {
    if (!pending) return
    save(pending.timeMs, pending.memoMs, ok ? pending.penalty : 'DNF', pending.scramble)
    setPending(null)
    setMemoMs(null)
    go('idle')
  }

  const list = useMemo(() => solves.filter((s) => s.puzzle === puzzle), [solves, puzzle])
  const stats = useMemo(() => computeStats(list), [list])
  const history = useMemo(() => [...list].reverse(), [list])
  const selectedSolve = history.find((s) => s.id === selected) ?? null

  const setPenalty = (id: string, p: Penalty) =>
    setSolves((prev) => prev.map((s) => (s.id === id ? { ...s, penalty: s.penalty === p ? 'none' : p } : s)))
  const remove = (id: string) => {
    setSolves((prev) => prev.filter((s) => s.id !== id))
    if (selected === id) setSelected(null)
  }
  const clearSession = () => {
    if (list.length && window.confirm(`Apagar as ${list.length} resoluções de ${meta.label}?`)) {
      setSolves((prev) => prev.filter((s) => s.puzzle !== puzzle))
      setSelected(null)
    }
  }

  /* ---------- exibição do cronômetro ---------- */
  let big: string
  let label: string
  let tone = 'text-ink'
  if (phase === 'inspection') {
    big = inspEl > 15 ? '+2' : String(Math.ceil(15 - inspEl))
    label = 'Inspeção — segure Espaço e solte para iniciar'
    if (inspEl >= 12) tone = 'text-bad'
    else if (inspEl >= 8) tone = 'text-accent'
  } else if (phase === 'memo') {
    big = formatMs(display)
    label = 'Memorização — toque em Espaço para iniciar a execução'
    tone = 'text-accent'
  } else if (phase === 'exec') {
    big = formatMs(display)
    label = `Execução (memorização ${formatMs(memoMs)}) — toque em Espaço para parar`
  } else if (phase === 'running') {
    big = formatMs(display)
    label = 'Resolvendo — qualquer toque em Espaço para parar'
  } else if (phase === 'judge') {
    big = formatMs(display)
    label = `Memorização ${formatMs(pending?.memoMs ?? null)} · Execução ${formatMs((pending?.timeMs ?? 0) - (pending?.memoMs ?? 0))}`
  } else {
    big = formatMs(display)
    label = held === 'ready' ? 'Solte para iniciar' : held === 'holding' ? 'Segure…' : inspection ? 'Segure Espaço e solte para iniciar a inspeção' : isBld ? 'Segure Espaço e solte para iniciar a memorização' : 'Segure Espaço e solte para iniciar'
    if (held === 'ready') tone = 'text-ok'
    else if (held === 'holding') tone = 'text-bad'
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-6">
        {/* scramble */}
        <section className="rounded-lg border border-line bg-panel p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-muted">Scramble · {meta.label}</h2>
            <div className="flex gap-2">
              <button className={btn} onClick={() => setNonce((n) => n + 1)} disabled={phase !== 'idle'}>
                Novo scramble
              </button>
            </div>
          </div>
          <p className="mt-3 break-words font-mono text-lg leading-relaxed">{scramble || 'Gerando scramble…'}</p>
        </section>

        {/* cronômetro */}
        <section
          className={`select-none rounded-lg border bg-panel px-4 py-10 text-center transition-colors ${
            held === 'ready' ? 'border-ok' : held === 'holding' ? 'border-bad' : 'border-line'
          }`}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return
            press()
          }}
          onPointerUp={release}
          onPointerCancel={release}
          style={{ touchAction: 'manipulation' }}
        >
          <div className={`font-mono text-7xl font-medium tabular-nums sm:text-8xl ${tone}`}>{big}</div>
          <div className="mt-4 text-sm text-muted">{label}</div>
          {phase === 'judge' && (
            <div className="mt-6 flex justify-center gap-3">
              <button className="rounded-md border border-ok px-5 py-2 text-ok hover:bg-ok/10" onClick={() => judge(true)}>
                OK
              </button>
              <button className="rounded-md border border-bad px-5 py-2 text-bad hover:bg-bad/10" onClick={() => judge(false)}>
                DNF
              </button>
            </div>
          )}
        </section>

        <div className="flex flex-wrap items-center gap-2">
          <button className={inspection ? btnOn : btn} onClick={() => setInspection((v) => !v)} disabled={phase !== 'idle'}>
            Inspeção WCA 15s {inspection ? 'ligada' : 'desligada'}
          </button>
          <div className="ml-auto flex gap-2">
            <button className={view === '2D' ? btnOn : btn} onClick={() => setView('2D')}>
              2D
            </button>
            <button className={view === '3D' ? btnOn : btn} onClick={() => setView('3D')}>
              3D
            </button>
          </div>
        </div>

        {/* estatísticas */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="PB" value={formatMs(stats.pb)} />
          <Stat label="Ao5" value={formatMs(stats.ao5)} />
          <Stat label="Ao12" value={formatMs(stats.ao12)} />
          <Stat label="Média geral" value={formatMs(stats.mean)} />
        </section>

        {/* histórico */}
        <section className="rounded-lg border border-line bg-panel">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-medium text-muted">Histórico · {list.length} resoluções</h2>
            <button className="text-xs text-muted hover:text-bad" onClick={clearSession} disabled={!list.length}>
              Limpar {meta.label}
            </button>
          </div>
          {history.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">Nenhuma resolução ainda. Segure Espaço, solte e resolva.</p>
          ) : (
            <ul className="max-h-[420px] divide-y divide-line overflow-y-auto">
              {history.map((s, i) => (
                <li key={s.id} className={selected === s.id ? 'bg-raise' : ''}>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
                    <span className="w-8 font-mono text-xs text-muted">{history.length - i}</span>
                    <span className={`w-28 font-mono text-lg tabular-nums ${s.penalty === 'DNF' ? 'text-bad' : s.penalty === '+2' ? 'text-accent' : ''}`}>
                      {formatSolve(s)}
                    </span>
                    {s.memoMs !== undefined && (
                      <span className="font-mono text-xs text-muted">
                        memo {formatMs(s.memoMs)} · exec {formatMs(s.timeMs - s.memoMs)}
                      </span>
                    )}
                    <span className="ml-auto flex gap-1.5">
                      <button className={s.penalty === '+2' ? btnOn : btn} onClick={() => setPenalty(s.id, '+2')}>
                        +2
                      </button>
                      <button className={s.penalty === 'DNF' ? btnOn : btn} onClick={() => setPenalty(s.id, 'DNF')}>
                        DNF
                      </button>
                      <button className={selected === s.id ? btnOn : btn} onClick={() => setSelected(selected === s.id ? null : s.id)}>
                        Scramble
                      </button>
                      <button className={btn} onClick={() => remove(s.id)} aria-label="Excluir resolução">
                        Excluir
                      </button>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {selectedSolve && (
            <div className="border-t border-line p-4">
              <p className="break-words font-mono text-sm text-muted">{selectedSolve.scramble || '(scramble indisponível)'}</p>
              {selectedSolve.scramble && (
                <twisty-player
                  key={selectedSolve.id}
                  puzzle={puzzleMeta(selectedSolve.puzzle).twisty}
                  experimental-setup-alg={selectedSolve.scramble}
                  visualization="2D"
                  control-panel="none"
                  background="none"
                  style={{ width: '100%', height: 200 }}
                />
              )}
            </div>
          )}
        </section>
      </div>

      {/* visualização */}
      <aside className="space-y-3">
        <div className="rounded-lg border border-line bg-panel p-3">
          <h2 className="mb-2 text-sm font-medium text-muted">Estado embaralhado</h2>
          {scramble ? (
            <twisty-player
              key={`${puzzle}-${view}-${scramble}`}
              puzzle={meta.twisty}
              experimental-setup-alg={scramble}
              visualization={view}
              control-panel="none"
              background="none"
              style={{ width: '100%', height: 300 }}
            />
          ) : (
            <div className="grid h-[300px] place-items-center text-sm text-muted">Gerando…</div>
          )}
        </div>
        <p className="text-xs leading-relaxed text-muted">
          {isBld
            ? '2x2 BLD: 1º toque inicia a memorização, 2º registra o split e inicia a execução, 3º finaliza e pede OK/DNF.'
            : 'Esc cancela a tentativa. Inspeção: +2 após 15s, DNF após 17s. Em tela de toque, toque na área do cronômetro.'}
        </p>
      </aside>
    </div>
  )
}
