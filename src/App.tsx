import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import 'cubing/twisty'
import AlgLibrary from './components/AlgLibrary'
import DrillArena from './components/DrillArena'
import TimerView from './components/TimerView'
import { useLocalStorage } from './hooks/useLocalStorage'
import { PUZZLES } from './types/cube'
import type { DrillRecord, PuzzleId, SolveRecord } from './types/cube'
import { STORAGE_KEYS, exportBackupJson, importBackupJson } from './utils/backup'

type Tab = 'timer' | 'algs' | 'drill'

const TABS: Array<[Tab, string]> = [
  ['timer', 'Cronômetro'],
  ['algs', 'Algoritmos'],
  ['drill', 'Drill'],
]

const headerBtn = 'rounded-md border border-line bg-panel px-3 py-1.5 text-sm text-ink transition-colors hover:border-zinc-500'

export default function App() {
  const [puzzle, setPuzzle] = useState<PuzzleId>('3x3')
  const [tab, setTab] = useState<Tab>('timer')
  const [solves, setSolves] = useLocalStorage<SolveRecord[]>(STORAGE_KEYS.solves, [])
  const [mastered, setMastered] = useLocalStorage<string[]>(STORAGE_KEYS.mastered, [])
  const [drills, setDrills] = useLocalStorage<DrillRecord[]>(STORAGE_KEYS.drills, [])
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const onImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!window.confirm('Importar substitui os dados atuais (resoluções, dominados e drills). Continuar?')) return
    try {
      const s = await importBackupJson(file)
      setNotice({ kind: 'ok', text: `Backup importado: ${s.solves} resoluções, ${s.mastered} dominados, ${s.drills} drills. Recarregando…` })
      window.setTimeout(() => window.location.reload(), 900)
    } catch (err) {
      setNotice({ kind: 'error', text: err instanceof Error ? err.message : 'Falha ao importar o backup.' })
    }
  }

  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-line bg-bg">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
          <h1 className="font-mono text-lg font-medium tracking-tight">CubeLab Studio</h1>
          <nav className="flex gap-1" aria-label="Seções">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                aria-current={tab === id ? 'page' : undefined}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${tab === id ? 'bg-raise text-accent' : 'text-muted hover:text-ink'}`}
              >
                {label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex gap-2">
            <button className={headerBtn} onClick={exportBackupJson}>
              Exportar backup (.json)
            </button>
            <button className={headerBtn} onClick={() => fileRef.current?.click()}>
              Importar backup (.json)
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onImport} />
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3" role="tablist" aria-label="Modalidade">
          {PUZZLES.map((p) => (
            <button
              key={p.id}
              role="tab"
              aria-selected={puzzle === p.id}
              onClick={() => setPuzzle(p.id)}
              className={`whitespace-nowrap rounded-md border px-3 py-1.5 font-mono text-sm transition-colors ${
                puzzle === p.id ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:text-ink'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </header>

      {notice && (
        <div className={`mx-auto mt-4 max-w-6xl px-4`}>
          <p className={`rounded-md border px-4 py-2 text-sm ${notice.kind === 'ok' ? 'border-ok/50 text-ok' : 'border-bad/50 text-bad'}`} role="status">
            {notice.text}
          </p>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6">
        {tab === 'timer' && <TimerView puzzle={puzzle} solves={solves} setSolves={setSolves} />}
        {tab === 'algs' && <AlgLibrary puzzle={puzzle} mastered={mastered} setMastered={setMastered} />}
        {tab === 'drill' && <DrillArena puzzle={puzzle} drills={drills} setDrills={setDrills} />}
      </main>
    </div>
  )
}
