import { useEffect, useMemo, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { METHOD_LABEL, UNVERIFIED, getAlgs, getCategories } from '../data'
import { VIDEOS, diagramFor } from '../data/videos'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { STORAGE_KEYS } from '../utils/backup'
import { caseSetup, puzzleMeta } from '../types/cube'
import type { AlgCase, Level, PuzzleId } from '../types/cube'
import FingertrickModal from './FingertrickModal'
import TwistyView, { stickeringFor } from './TwistyView'

interface Props {
  puzzle: PuzzleId
  mastered: string[]
  setMastered: Dispatch<SetStateAction<string[]>>
}

type Status = 'all' | 'mastered' | 'pending'

const chip = (on: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm transition-colors ${on ? 'border-accent bg-accent/10 text-accent' : 'border-line bg-raise text-ink hover:border-zinc-500'}`


/** Miniatura do caso; só monta o player quando o card aparece na tela. */
function CaseThumb({ c }: { c: AlgCase }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // monta/desmonta conforme o card entra e sai da tela (limite de contextos WebGL)
    const io = new IntersectionObserver((entries) => setSeen(entries.some((e) => e.isIntersecting)), { rootMargin: '150px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const ll = c.puzzle === '3x3' && (c.category.startsWith('OLL') || c.category.startsWith('PLL'))
  const f2l = c.puzzle === '3x3' && c.category.startsWith('F2L')
  return (
    <div ref={ref} className="h-[130px] overflow-hidden rounded-md border border-line bg-bg">
      {seen && (
        <TwistyView
          puzzle={puzzleMeta(c.puzzle).twisty}
          setupAlg={caseSetup(c)}
          visualization={ll ? 'experimental-2D-LL' : f2l ? '3D' : '2D'}
          stickering={stickeringFor(c)}
          height={130}
        />
      )}
    </div>
  )
}

export default function AlgLibrary({ puzzle, mastered, setMastered }: Props) {
  const [level, setLevel] = useState<Level>('basic')
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<Status>('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const [videos, setVideos] = useLocalStorage<Record<string, string>>(STORAGE_KEYS.videos, {})

  const all = useMemo(() => getAlgs(puzzle, level), [puzzle, level])
  const categories = useMemo(() => getCategories(puzzle, level), [puzzle, level])
  const cat = categories.includes(category) ? category : 'all'
  const masteredSet = useMemo(() => new Set(mastered), [mastered])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return all.filter((c) => {
      if (cat !== 'all' && c.category !== cat) return false
      if (status === 'mastered' && !masteredSet.has(c.id)) return false
      if (status === 'pending' && masteredSet.has(c.id)) return false
      if (q && !c.name.toLowerCase().includes(q) && !c.alg.toLowerCase().includes(q) && !(c.altAlg ?? '').toLowerCase().includes(q)) return false
      return true
    })
  }, [all, cat, status, query, masteredSet])

  const doneCount = all.filter((c) => masteredSet.has(c.id)).length
  const pct = all.length ? Math.round((doneCount / all.length) * 100) : 0
  const open: AlgCase | undefined = openId ? all.find((c) => c.id === openId) : undefined

  const toggle = (id: string) => setMastered((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {(['basic', 'advanced'] as Level[]).map((l) => (
          <button key={l} className={chip(level === l)} onClick={() => setLevel(l)}>
            {l === 'basic' ? 'Método Básico' : 'Método Avançado'} · {METHOD_LABEL[puzzle][l]}
          </button>
        ))}
      </div>

      {UNVERIFIED.includes(puzzle) && (
        <p className="rounded-md border border-accent/40 bg-accent/5 px-4 py-3 text-sm text-accent">
          Lista de referência de {puzzleMeta(puzzle).label}: os movimentos são válidos, mas os estados resultantes não foram verificados por simulação. Confira no player e substitua pelos seus algoritmos quando precisar.
        </p>
      )}

      <section className="rounded-lg border border-line bg-panel p-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-medium text-muted">Progresso · {METHOD_LABEL[puzzle][level]}</h2>
          <span className="font-mono text-sm tabular-nums">
            {doneCount}/{all.length} · {pct}%
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
        </div>
      </section>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nome ou notação (ex.: Sune, R U R')"
          className="rounded-md border border-line bg-panel px-3 py-2 font-mono text-sm placeholder:text-muted focus:border-accent focus:outline-none"
        />
        <select
          value={cat}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-line bg-panel px-3 py-2 text-sm"
          aria-label="Filtrar por categoria"
        >
          <option value="all">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          {(
            [
              ['all', 'Todos'],
              ['pending', 'Pendentes'],
              ['mastered', 'Dominados'],
            ] as Array<[Status, string]>
          ).map(([v, l]) => (
            <button key={v} className={chip(status === v)} onClick={() => setStatus(v)}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-lg border border-line bg-panel px-4 py-10 text-center text-sm text-muted">Nenhum caso com esses filtros. Limpe a busca ou troque a categoria.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => {
            const ok = masteredSet.has(c.id)
            return (
              <li key={c.id} className={`flex flex-col rounded-lg border bg-panel p-4 ${ok ? 'border-ok/50' : 'border-line'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-medium">{c.name}</h3>
                    <p className="text-xs text-muted">{c.category}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={ok}
                    onChange={() => toggle(c.id)}
                    aria-label={`Marcar ${c.name} como dominado`}
                    className="mt-1 size-4 accent-[#7dd3a8]"
                  />
                </div>
                <div className="mt-3">
                  {diagramFor(c) ? (
                    <div className="flex h-[150px] items-center justify-center overflow-hidden rounded-md border border-line bg-bg">
                      <img src={diagramFor(c)} alt={`Diagrama de ${c.name}`} loading="lazy" className="h-full w-auto rounded" />
                    </div>
                  ) : (
                    <CaseThumb c={c} />
                  )}
                </div>
                <p className="mt-3 flex-1 break-words font-mono text-sm leading-relaxed">{c.alg}</p>
                <button className="mt-4 rounded-md border border-line bg-raise px-3 py-1.5 text-sm hover:border-zinc-500" onClick={() => setOpenId(c.id)}>
                  Fingertricks e player
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {open && (
        <FingertrickModal alg={open} mastered={masteredSet.has(open.id)} onToggleMastered={() => toggle(open.id)} onClose={() => setOpenId(null)}
          videoUrl={videos[open.id] ?? VIDEOS[open.id]}
          onSaveVideo={(url) => setVideos((prev) => { const next = { ...prev }; if (url) next[open.id] = url; else delete next[open.id]; return next })}
        />
      )}
    </div>
  )
}
