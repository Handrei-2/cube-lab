import { useEffect, useMemo, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import TwistyView from './TwistyView'
import { getAlgs, getCategories } from '../data'
import { diagramFor } from '../data/videos'
import { caseSetup, countTurns, invertAlg, parseMoves, puzzleMeta } from '../types/cube'
import type { AlgCase, DrillMode, DrillRecord, Level, PuzzleId } from '../types/cube'
import { createMetronome } from '../utils/audio'
import type { Metronome } from '../utils/audio'
import { formatMs } from '../utils/stats'

interface Props {
  puzzle: PuzzleId
  drills: DrillRecord[]
  setDrills: Dispatch<SetStateAction<DrillRecord[]>>
}

type NewRecord = Omit<DrillRecord, 'id' | 'date'>
type AddFn = (r: NewRecord) => void

const rnd = (n: number) => Math.floor(Math.random() * n)
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
const fmtTps = (v: number | null | undefined) => (v === null || v === undefined ? '—' : v.toFixed(2))

const btn =
  'rounded-md border border-line bg-raise px-3 py-1.5 text-sm text-ink transition-colors hover:border-zinc-500 disabled:hover:border-line'
const chip = (on: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm transition-colors ${on ? 'border-accent bg-accent/10 text-accent' : 'border-line bg-raise text-ink hover:border-zinc-500'}`
const card = 'rounded-lg border border-line bg-panel p-4'

/** Espaço dispara o handler (ignora campos de texto; mantém botões focados inertes). */
function useSpace(handler: () => void) {
  const ref = useRef(handler)
  useEffect(() => {
    ref.current = handler
  })
  useEffect(() => {
    const typing = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      return !!t && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)
    }
    const down = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || typing(e)) return
      e.preventDefault()
      if (!e.repeat) ref.current()
    }
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !typing(e)) e.preventDefault()
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])
}

/** Atualiza `elapsed` a cada frame enquanto `active` for verdadeiro. */
function useClock(active: boolean, startRef: { current: number }, setElapsed: (n: number) => void) {
  useEffect(() => {
    if (!active) return
    let id = 0
    const f = () => {
      setElapsed(performance.now() - startRef.current)
      id = requestAnimationFrame(f)
    }
    id = requestAnimationFrame(f)
    return () => cancelAnimationFrame(id)
  }, [active, startRef, setElapsed])
}

function Recent({ rows, render }: { rows: DrillRecord[]; render: (r: DrillRecord) => string }) {
  if (!rows.length) return null
  return (
    <div className={card}>
      <h3 className="mb-2 text-sm font-medium text-muted">Últimos registros</h3>
      <ul className="space-y-1 font-mono text-sm">
        {rows
          .slice(-8)
          .reverse()
          .map((r) => (
            <li key={r.id} className="flex justify-between gap-3">
              <span className="truncate text-muted">{new Date(r.date).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
              <span className="truncate">{render(r)}</span>
            </li>
          ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 1. Execução & TPS                                                   */
/* ------------------------------------------------------------------ */

function ExecMode({ puzzle, drills, add }: { puzzle: PuzzleId; drills: DrillRecord[]; add: AddFn }) {
  const [level, setLevel] = useState<Level>('basic')
  const [category, setCategory] = useState('all')
  const [hide, setHide] = useState(false)
  const [caseId, setCaseId] = useState<string | null>(null)
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [result, setResult] = useState<{ timeMs: number; tps: number; pb: boolean } | null>(null)
  const start = useRef(0)

  const categories = useMemo(() => getCategories(puzzle, level), [puzzle, level])
  const cat = categories.includes(category) ? category : 'all'
  const pool = useMemo(() => getAlgs(puzzle, level).filter((c) => cat === 'all' || c.category === cat), [puzzle, level, cat])
  const current = pool.find((c) => c.id === caseId) ?? null

  useEffect(() => {
    if (!current && pool.length) setCaseId(pool[rnd(pool.length)].id)
  }, [current, pool])

  useClock(phase === 'running', start, setElapsed)

  const reset = () => {
    setPhase('idle')
    setElapsed(0)
    setResult(null)
  }

  const next = () => {
    const others = pool.filter((c) => c.id !== caseId)
    const src = others.length ? others : pool
    if (src.length) setCaseId(src[rnd(src.length)].id)
    reset()
  }

  useSpace(() => {
    if (!current) return
    if (phase === 'idle') {
      start.current = performance.now()
      setElapsed(0)
      setPhase('running')
    } else if (phase === 'running') {
      const t = performance.now() - start.current
      const turns = countTurns(current.alg)
      const tps = turns / (t / 1000)
      const prev = drills.filter((d) => d.mode === 'exec' && d.label === current.id)
      const pb = prev.length === 0 || t < Math.min(...prev.map((d) => d.timeMs))
      add({ mode: 'exec', puzzle, label: current.id, timeMs: Math.round(t), tps: Number(tps.toFixed(3)) })
      setElapsed(t)
      setResult({ timeMs: t, tps, pb })
      setPhase('done')
    } else {
      next()
    }
  })

  const mine = current ? drills.filter((d) => d.mode === 'exec' && d.label === current.id) : []
  const bestTime = mine.length ? Math.min(...mine.map((d) => d.timeMs)) : null
  const bestTps = mine.length ? Math.max(...mine.map((d) => d.tps ?? 0)) : null
  const turns = current ? countTurns(current.alg) : 0

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['basic', 'advanced'] as Level[]).map((l) => (
            <button
              key={l}
              className={chip(level === l)}
              onClick={() => {
                setLevel(l)
                setCaseId(null)
                reset()
              }}
            >
              {l === 'basic' ? 'Básico' : 'Avançado'}
            </button>
          ))}
          <select
            value={cat}
            onChange={(e) => {
              setCategory(e.target.value)
              setCaseId(null)
              reset()
            }}
            className="rounded-md border border-line bg-panel px-3 py-1.5 text-sm"
            aria-label="Categoria"
          >
            <option value="all">Todas as categorias</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <label className="ml-auto flex items-center gap-2 text-sm">
            <input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} className="size-4" />
            Ocultar notação
          </label>
        </div>

        <section className={`${card} text-center`}>
          {current ? (
            <>
              <p className="text-xs text-muted">{current.category}</p>
              <h2 className="mt-1 text-2xl font-medium">{current.name}</h2>
              <p className="mx-auto mt-3 min-h-14 max-w-xl break-words font-mono text-lg leading-relaxed">
                {hide ? <span className="text-muted">notação oculta · {turns} movimentos</span> : current.alg}
              </p>
              <div className={`mt-4 font-mono text-6xl tabular-nums ${phase === 'running' ? 'text-accent' : ''}`}>{formatMs(elapsed)}</div>
              {result && (
                <p className="mt-3 font-mono text-sm">
                  <span className="text-muted">TPS </span>
                  {fmtTps(result.tps)}
                  {result.pb && <span className="ml-3 text-ok">novo recorde</span>}
                </p>
              )}
              <p className="mt-4 text-sm text-muted">
                {phase === 'idle' ? 'Espaço inicia a execução' : phase === 'running' ? 'Espaço para parar' : 'Espaço sorteia o próximo caso'}
              </p>
            </>
          ) : (
            <p className="py-10 text-sm text-muted">Nenhum caso nesta seleção.</p>
          )}
        </section>

        <div className="flex gap-2">
          <button className={btn} onClick={next} disabled={!pool.length}>
            Sortear outro caso
          </button>
        </div>

        <Recent rows={drills.filter((d) => d.mode === 'exec' && d.puzzle === puzzle)} render={(r) => `${r.label.split(':').slice(-1)[0]} · ${formatMs(r.timeMs)} · ${fmtTps(r.tps)} TPS`} />
      </div>

      <aside className="space-y-3">
        {current && (
          <div className={card}>
            <TwistyView puzzle={puzzleMeta(current.puzzle).twisty} setupAlg={caseSetup(current)} height={240} />
          </div>
        )}
        <div className={card}>
          <h3 className="mb-2 text-sm font-medium text-muted">Recordes neste caso</h3>
          <dl className="grid grid-cols-2 gap-2 font-mono text-sm">
            <dt className="text-muted">Melhor tempo</dt>
            <dd className="text-right">{formatMs(bestTime)}</dd>
            <dt className="text-muted">Melhor TPS</dt>
            <dd className="text-right">{fmtTps(bestTps)}</dd>
            <dt className="text-muted">Tentativas</dt>
            <dd className="text-right">{mine.length}</dd>
          </dl>
        </div>
      </aside>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Triggers & Fluxo                                                 */
/* ------------------------------------------------------------------ */

interface TriggerDrill {
  name: string
  alg: string
}

const TRIGGER_DRILLS: Record<PuzzleId, TriggerDrill[]> = {
  '3x3': [
    { name: 'Sexy Move', alg: "R U R' U'" },
    { name: 'Sledgehammer', alg: "R' F R F'" },
    { name: 'Sune', alg: "R U R' U R U2 R'" },
    { name: 'Inserção F2L', alg: "R U R' U' R U R'" },
  ],
  '2x2': [
    { name: 'Sexy Move', alg: "R U R' U'" },
    { name: 'Sledgehammer', alg: "R' F R F'" },
    { name: 'Sune', alg: "R U R' U R U2 R'" },
  ],
  '2x2-bld': [
    { name: 'Sexy Move', alg: "R U R' U'" },
    { name: 'Cauda da Y-Perm', alg: "R U R' U' R' F R F'" },
    { name: 'Comutador Orozco', alg: "R U R' D R U' R' D'" },
  ],
  skewb: [
    { name: 'Sledgehammer', alg: "R' L R L'" },
    { name: 'Hedge Slammer', alg: "L R' L' R" },
    { name: 'Sune', alg: "R U R' U R U2 R'" },
  ],
  pyraminx: [
    { name: 'Inserção direita', alg: "R U R'" },
    { name: 'Inserção esquerda', alg: "L' U' L" },
    { name: 'Sexy Move', alg: "R U R' U'" },
  ],
  megaminx: [
    { name: 'R++ D++', alg: 'R++ D++' },
    { name: 'R-- D--', alg: 'R-- D--' },
    { name: 'Sexy Move', alg: "R U R' U'" },
  ],
  sq1: [
    { name: '(1,0) / (-1,-1) / (0,1)', alg: '(1,0) / (-1,-1) / (0,1) /' },
    { name: '(3,0) / (-3,0)', alg: '(3,0) / (-3,0) /' },
    { name: 'Slice duplo', alg: '/ (3,3) / (-3,-3)' },
  ],
}

function TriggerMode({ puzzle, drills, add }: { puzzle: PuzzleId; drills: DrillRecord[]; add: AddFn }) {
  const list = TRIGGER_DRILLS[puzzle]
  const [idx, setIdx] = useState(0)
  const [reps, setReps] = useState(6)
  const [bpm, setBpm] = useState(80)
  const [running, setRunning] = useState(false)
  const [beat, setBeat] = useState(-1)

  const trig = list[Math.min(idx, list.length - 1)]
  const moves = useMemo(() => parseMoves(trig.alg), [trig.alg])
  const met = useRef<Metronome | null>(null)
  const startAt = useRef(0)
  const cfg = useRef({ moves, reps, bpm, name: trig.name, puzzle, add })

  useEffect(() => {
    cfg.current = { moves, reps, bpm, name: trig.name, puzzle, add }
  })

  useEffect(() => {
    const metronome = createMetronome((b) => {
      const c = cfg.current
      if (b >= c.moves.length * c.reps) {
        metronome.stop()
        setRunning(false)
        setBeat(-1)
        c.add({ mode: 'trigger', puzzle: c.puzzle, label: c.name, timeMs: Math.round(performance.now() - startAt.current), bpm: c.bpm, reps: c.reps })
      } else {
        setBeat(b)
      }
    })
    met.current = metronome
    return () => metronome.stop()
  }, [])

  useEffect(() => {
    met.current?.setBpm(bpm)
  }, [bpm])

  const toggle = () => {
    if (running) {
      met.current?.stop()
      setRunning(false)
      setBeat(-1)
    } else {
      startAt.current = performance.now()
      setBeat(-1)
      setRunning(true)
      met.current?.start(bpm)
    }
  }
  useSpace(toggle)

  const rep = beat >= 0 ? Math.floor(beat / moves.length) + 1 : 0
  const mine = drills.filter((d) => d.mode === 'trigger' && d.puzzle === puzzle && d.label === trig.name)
  const bestBpm = mine.length ? Math.max(...mine.map((d) => d.bpm ?? 0)) : null

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {list.map((t, i) => (
          <button
            key={t.name}
            className={chip(i === idx)}
            onClick={() => {
              if (running) toggle()
              setIdx(i)
            }}
          >
            {t.name}
          </button>
        ))}
      </div>

      <section className={`${card} text-center`}>
        <p className="text-xs text-muted">
          {reps}× {trig.name}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 font-mono text-3xl">
          {moves.map((mv, i) => (
            <span
              key={`${mv}-${i}`}
              className={`rounded-md border px-3 py-1 ${beat >= 0 && beat % moves.length === i ? 'border-accent bg-accent/15 text-accent' : 'border-line'}`}
            >
              {mv}
            </span>
          ))}
        </div>
        <p className="mt-5 font-mono text-4xl tabular-nums">
          {rep || '—'} <span className="text-muted">/ {reps}</span>
        </p>
        <p className="mt-2 text-sm text-muted">{running ? 'Acompanhe o metrônomo: uma batida por movimento. Espaço interrompe.' : 'Espaço ou o botão inicia o drill.'}</p>
        <button className="mt-5 rounded-md border border-accent bg-accent/10 px-6 py-2 text-accent" onClick={toggle}>
          {running ? 'Parar' : 'Iniciar'}
        </button>
      </section>

      <section className={`${card} grid gap-4 sm:grid-cols-2`}>
        <label className="flex items-center gap-3 text-sm">
          <span className="w-16 text-muted">BPM</span>
          <input type="range" min={40} max={240} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="flex-1" />
          <span className="w-10 font-mono tabular-nums">{bpm}</span>
        </label>
        <label className="flex items-center gap-3 text-sm">
          <span className="w-16 text-muted">Repetições</span>
          <input type="range" min={2} max={20} value={reps} disabled={running} onChange={(e) => setReps(Number(e.target.value))} className="flex-1" />
          <span className="w-10 font-mono tabular-nums">{reps}</span>
        </label>
        <p className="font-mono text-sm text-muted sm:col-span-2">
          Maior BPM concluído neste trigger: <span className="text-ink">{bestBpm ?? '—'}</span> · sessões: {mine.length}
        </p>
      </section>

      <Recent rows={drills.filter((d) => d.mode === 'trigger' && d.puzzle === puzzle)} render={(r) => `${r.label} · ${r.reps}× a ${r.bpm} BPM · ${formatMs(r.timeMs)}`} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Combo multi-etapa                                                */
/* ------------------------------------------------------------------ */

interface Stage {
  level: Level
  prefix: string
}
interface Combo {
  label: string
  stages: [Stage, Stage]
}

const COMBOS: Record<PuzzleId, Combo[]> = {
  '3x3': [
    { label: 'OLL + PLL', stages: [{ level: 'advanced', prefix: 'OLL' }, { level: 'advanced', prefix: 'PLL' }] },
    { label: 'OCLL + PLL 2-Look', stages: [{ level: 'basic', prefix: 'OLL · OCLL' }, { level: 'basic', prefix: 'PLL' }] },
  ],
  '2x2': [
    { label: 'OLL + PBL', stages: [{ level: 'basic', prefix: 'Ortega · OLL' }, { level: 'basic', prefix: 'Ortega · PBL' }] },
    { label: 'CLL + PBL', stages: [{ level: 'advanced', prefix: 'CLL' }, { level: 'basic', prefix: 'Ortega · PBL' }] },
  ],
  '2x2-bld': [{ label: 'Setup + Setup', stages: [{ level: 'basic', prefix: 'Setup Speffz' }, { level: 'basic', prefix: 'Setup Speffz' }] }],
  skewb: [{ label: 'CO + Centros', stages: [{ level: 'basic', prefix: 'Orientação de cantos' }, { level: 'basic', prefix: 'Permutação de centros' }] }],
  pyraminx: [{ label: 'LBL + L4E', stages: [{ level: 'basic', prefix: 'Última camada LBL' }, { level: 'advanced', prefix: 'L4E' }] }],
  megaminx: [{ label: 'EO + EP', stages: [{ level: 'basic', prefix: 'Orientação de meios' }, { level: 'basic', prefix: 'Permutação de meios' }] }],
  sq1: [{ label: 'CO + EO', stages: [{ level: 'basic', prefix: 'CO' }, { level: 'basic', prefix: 'EO' }] }],
}

function ComboMode({ puzzle, drills, add }: { puzzle: PuzzleId; drills: DrillRecord[]; add: AddFn }) {
  const combos = COMBOS[puzzle]
  const [ci, setCi] = useState(0)
  const [hide, setHide] = useState(false)
  const [picks, setPicks] = useState<[AlgCase, AlgCase] | null>(null)
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [tps, setTps] = useState<number | null>(null)
  const start = useRef(0)
  const combo = combos[Math.min(ci, combos.length - 1)]

  const roll = (c: Combo): [AlgCase, AlgCase] | null => {
    const pools = c.stages.map((s) => getAlgs(puzzle, s.level).filter((a) => a.category.startsWith(s.prefix)))
    if (pools.some((p) => !p.length)) return null
    return [pools[0][rnd(pools[0].length)], pools[1][rnd(pools[1].length)]]
  }

  useEffect(() => {
    setPicks(roll(combo))
    setPhase('idle')
    setElapsed(0)
    setTps(null)
    // roll depende só de puzzle/combo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle, ci])

  useClock(phase === 'running', start, setElapsed)

  const next = () => {
    setPicks(roll(combo))
    setPhase('idle')
    setElapsed(0)
    setTps(null)
  }

  useSpace(() => {
    if (!picks) return
    if (phase === 'idle') {
      start.current = performance.now()
      setElapsed(0)
      setPhase('running')
    } else if (phase === 'running') {
      const t = performance.now() - start.current
      const turns = countTurns(picks[0].alg) + countTurns(picks[1].alg)
      const v = turns / (t / 1000)
      setElapsed(t)
      setTps(v)
      setPhase('done')
      add({ mode: 'combo', puzzle, label: combo.label, timeMs: Math.round(t), tps: Number(v.toFixed(3)) })
    } else {
      next()
    }
  })

  const mine = drills.filter((d) => d.mode === 'combo' && d.puzzle === puzzle && d.label === combo.label)
  const best = mine.length ? Math.min(...mine.map((d) => d.timeMs)) : null

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {combos.map((c, i) => (
            <button key={c.label} className={chip(i === ci)} onClick={() => setCi(i)}>
              {c.label}
            </button>
          ))}
          <label className="ml-auto flex items-center gap-2 text-sm">
            <input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} className="size-4" />
            Ocultar notação
          </label>
        </div>

        <section className={`${card} text-center`}>
          {picks ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {picks.map((p, i) => (
                  <div key={i} className="rounded-md border border-line bg-raise p-3">
                    <p className="text-xs text-muted">Etapa {i + 1} · {p.category}</p>
                    <p className="mt-1 text-lg font-medium">{p.name}</p>
                    {diagramFor(p) ? (
                      <div className="mt-2 flex h-[150px] items-center justify-center overflow-hidden rounded border border-line bg-bg">
                        <img src={diagramFor(p)} alt={`Diagrama de ${p.name}`} className="h-full w-auto rounded" />
                      </div>
                    ) : (
                      <div className="mt-2 overflow-hidden rounded border border-line bg-bg">
                        <TwistyView puzzle={puzzleMeta(puzzle).twisty} setupAlg={caseSetup(p)} visualization="2D" height={120} />
                      </div>
                    )}
                    <p className="mt-2 break-words font-mono text-sm leading-relaxed">{hide ? <span className="text-muted">oculta</span> : p.alg}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-md border border-line bg-raise p-3 text-left">
                <p className="text-xs text-muted">Embaralhamento (aplique no cubo resolvido, amarelo em cima; depois resolva as duas etapas)</p>
                <p className="mt-1 break-words font-mono text-base leading-relaxed">{invertAlg(`${picks[0].alg} ${picks[1].alg}`)}</p>
              </div>
              <div className={`mt-5 font-mono text-6xl tabular-nums ${phase === 'running' ? 'text-accent' : ''}`}>{formatMs(elapsed)}</div>
              {tps !== null && (
                <p className="mt-2 font-mono text-sm">
                  <span className="text-muted">TPS total </span>
                  {fmtTps(tps)}
                </p>
              )}
              <p className="mt-3 text-sm text-muted">
                {phase === 'idle' ? 'Espaço inicia. Execute as duas etapas sem pausar.' : phase === 'running' ? 'Espaço ao terminar a segunda etapa' : 'Espaço sorteia um novo combo'}
              </p>
            </>
          ) : (
            <p className="py-10 text-sm text-muted">Não há casos suficientes para este combo.</p>
          )}
        </section>
        <button className={btn} onClick={next}>
          Sortear outro combo
        </button>
        <Recent rows={drills.filter((d) => d.mode === 'combo' && d.puzzle === puzzle)} render={(r) => `${r.label} · ${formatMs(r.timeMs)} · ${fmtTps(r.tps)} TPS`} />
      </div>
      <aside className="space-y-3">
        {picks && (
          <div className={card}>
            <TwistyView puzzle={puzzleMeta(puzzle).twisty} setupAlg={caseSetup({ puzzle, alg: `${picks[0].alg} ${picks[1].alg}` })} height={240} />
          </div>
        )}
        <div className={card}>
          <h3 className="mb-2 text-sm font-medium text-muted">Melhor tempo · {combo.label}</h3>
          <p className="font-mono text-2xl tabular-nums">{formatMs(best)}</p>
          <p className="mt-1 font-mono text-xs text-muted">{mine.length} tentativas</p>
        </div>
      </aside>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Drill 2x2 BLD (Speffz)                                           */
/* ------------------------------------------------------------------ */

const SPEFFZ = 'ABCDEFGHIJKLMNOPQRSTUVWX'.split('')

function makeLetters(n: number): string[] {
  const out: string[] = []
  while (out.length < n) {
    const l = SPEFFZ[rnd(SPEFFZ.length)]
    if (out[out.length - 1] !== l) out.push(l)
  }
  return out
}

function BldMode({ puzzle, drills, add }: { puzzle: PuzzleId; drills: DrillRecord[]; add: AddFn }) {
  const [len, setLen] = useState<number | 'rand'>('rand')
  const [letters, setLetters] = useState<string[]>([])
  const [phase, setPhase] = useState<'idle' | 'memo' | 'exec' | 'judge'>('idle')
  const [elapsed, setElapsed] = useState(0)
  const [memo, setMemo] = useState(0)
  const [total, setTotal] = useState(0)
  const start = useRef(0)

  useClock(phase === 'memo' || phase === 'exec', start, setElapsed)

  useSpace(() => {
    const now = performance.now()
    if (phase === 'idle') {
      const n = len === 'rand' ? 3 + rnd(4) : len
      setLetters(makeLetters(n))
      start.current = now
      setElapsed(0)
      setPhase('memo')
    } else if (phase === 'memo') {
      setMemo(now - start.current)
      setPhase('exec')
    } else if (phase === 'exec') {
      setTotal(now - start.current)
      setElapsed(now - start.current)
      setPhase('judge')
    }
  })

  const judge = (ok: boolean) => {
    add({ mode: 'bld', puzzle, label: `bld-${letters.length}`, timeMs: Math.round(total), memoMs: Math.round(memo), ok })
    setPhase('idle')
    setElapsed(0)
  }

  const rows = drills.filter((d) => d.mode === 'bld')
  const okRows = rows.filter((d) => d.ok)
  const bestOk = okRows.length ? Math.min(...okRows.map((d) => d.timeMs)) : null
  const rate = rows.length ? Math.round((okRows.length / rows.length) * 100) : null

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">Letras por rodada</span>
        {([3, 4, 5, 6, 'rand'] as Array<number | 'rand'>).map((n) => (
          <button key={n} className={chip(len === n)} onClick={() => setLen(n)} disabled={phase !== 'idle'}>
            {n === 'rand' ? '3 a 6' : n}
          </button>
        ))}
      </div>

      <section className={`${card} text-center`}>
        <p className="text-sm text-muted">
          {phase === 'idle' && 'Espaço gera a sequência e inicia a memorização'}
          {phase === 'memo' && 'Memorize. Espaço oculta as letras e inicia a execução vendada'}
          {phase === 'exec' && 'Execute de olhos fechados. Espaço ao terminar'}
          {phase === 'judge' && 'Confira a sequência e marque o resultado'}
        </p>
        <div className="my-6 flex min-h-20 flex-wrap items-center justify-center gap-3 font-mono text-6xl tracking-widest">
          {(phase === 'memo' || phase === 'judge') && letters.map((l, i) => <span key={i}>{l}</span>)}
          {phase === 'exec' && <span className="text-muted">· · ·</span>}
          {phase === 'idle' && <span className="text-muted">?</span>}
        </div>
        <div className={`font-mono text-5xl tabular-nums ${phase === 'memo' ? 'text-accent' : ''}`}>{formatMs(elapsed)}</div>
        {(phase === 'exec' || phase === 'judge') && (
          <p className="mt-2 font-mono text-sm text-muted">
            memorização {formatMs(memo)}
            {phase === 'judge' && ` · execução ${formatMs(total - memo)}`}
          </p>
        )}
        {phase === 'judge' && (
          <div className="mt-5 flex justify-center gap-3">
            <button className="rounded-md border border-ok px-5 py-2 text-ok hover:bg-ok/10" onClick={() => judge(true)}>
              Acertei
            </button>
            <button className="rounded-md border border-bad px-5 py-2 text-bad hover:bg-bad/10" onClick={() => judge(false)}>
              Errei
            </button>
          </div>
        )}
      </section>

      <section className={`${card} grid grid-cols-3 gap-3 font-mono text-sm`}>
        <div>
          <div className="text-xs text-muted">Melhor (acertos)</div>
          <div className="text-xl tabular-nums">{formatMs(bestOk)}</div>
        </div>
        <div>
          <div className="text-xs text-muted">Taxa de acerto</div>
          <div className="text-xl tabular-nums">{rate === null ? '—' : `${rate}%`}</div>
        </div>
        <div>
          <div className="text-xs text-muted">Rodadas</div>
          <div className="text-xl tabular-nums">{rows.length}</div>
        </div>
      </section>

      <p className="text-xs text-muted">Esquema Speffz: U face A–D (A = UBL), L E–H, F I–L, R M–P, B Q–T, D U–X. Letras iguais seguidas são evitadas.</p>
      <Recent rows={rows} render={(r) => `${r.label.replace('bld-', '')} letras · memo ${formatMs(r.memoMs ?? null)} · total ${formatMs(r.timeMs)} · ${r.ok ? 'OK' : 'erro'}`} />
    </div>
  )
}

/* ------------------------------------------------------------------ */

const TABS: Array<[DrillMode, string]> = [
  ['exec', 'Execução & TPS'],
  ['trigger', 'Triggers & Fluxo'],
  ['combo', 'Combo Multi-Etapa'],
  ['bld', 'Drill 2x2 BLD'],
]

export default function DrillArena({ puzzle, drills, setDrills }: Props) {
  const [mode, setMode] = useState<DrillMode>('exec')

  const add: AddFn = (r) => setDrills((prev) => [...prev, { ...r, id: uid(), date: Date.now() }])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={mode === id} className={chip(mode === id)} onClick={() => setMode(id)}>
            {label}
          </button>
        ))}
      </div>
      {mode === 'exec' && <ExecMode key={puzzle} puzzle={puzzle} drills={drills} add={add} />}
      {mode === 'trigger' && <TriggerMode key={puzzle} puzzle={puzzle} drills={drills} add={add} />}
      {mode === 'combo' && <ComboMode key={puzzle} puzzle={puzzle} drills={drills} add={add} />}
      {mode === 'bld' && <BldMode key={puzzle} puzzle={puzzle} drills={drills} add={add} />}
    </div>
  )
}
