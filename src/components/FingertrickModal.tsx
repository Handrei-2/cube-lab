import { useEffect, useMemo, useRef, useState } from 'react'
import TwistyView, { stickeringFor } from './TwistyView'
import { algVariants, buildFingertricks, caseSetup, parseMoves, puzzleMeta } from '../types/cube'
import type { AlgCase, Hand } from '../types/cube'
import { diagramFor, isDirectVideo, jpermLinks, youtubeEmbed } from '../data/videos'
import { createMetronome } from '../utils/audio'
import type { Metronome } from '../utils/audio'

interface Props {
  alg: AlgCase
  mastered: boolean
  onToggleMastered: () => void
  onClose: () => void
  videoUrl?: string
  onSaveVideo: (url: string) => void
}

const HAND_LABEL: Record<Hand, string> = { R: 'Mão direita', L: 'Mão esquerda', Both: 'Ambas as mãos' }
const HAND_STYLE: Record<Hand, string> = {
  R: 'border-sky-400/60 text-sky-300',
  L: 'border-violet-400/60 text-violet-300',
  Both: 'border-zinc-400/60 text-zinc-300',
}

const btn =
  'rounded-md border border-line bg-raise px-3 py-1.5 text-sm text-ink transition-colors hover:border-zinc-500 disabled:hover:border-line'

export default function FingertrickModal({ alg, mastered, onToggleMastered, onClose, videoUrl, onSaveVideo }: Props) {
  const [videoDraft, setVideoDraft] = useState('')
  const variants = useMemo(() => algVariants(alg), [alg])
  const [vi, setVi] = useState(0)
  const algText = variants[vi] ?? alg.alg
  const moves = useMemo(() => parseMoves(algText), [algText])
  const fingertricks = useMemo(() => (vi === 0 ? alg.fingertricks : buildFingertricks(alg.puzzle, algText)), [alg, vi, algText])
  const setup = useMemo(() => caseSetup(alg), [alg])
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [bpm, setBpm] = useState(100)
  const [view, setView] = useState<'2D' | '3D'>('3D')

  const stepRef = useRef(0)
  const met = useRef<Metronome | null>(null)

  useEffect(() => {
    stepRef.current = step
  }, [step])

  // metrônomo: cada batida avança um movimento
  useEffect(() => {
    const total = moves.length
    const metronome = createMetronome(() => {
      if (stepRef.current >= total) {
        metronome.stop()
        setPlaying(false)
      } else {
        stepRef.current += 1
        setStep(stepRef.current)
      }
    })
    met.current = metronome
    return () => metronome.stop()
  }, [moves.length])

  useEffect(() => {
    if (playing) {
      if (stepRef.current >= moves.length) {
        stepRef.current = 0
        setStep(0)
      }
      met.current?.start(bpm)
    } else {
      met.current?.stop()
    }
    // bpm é aplicado ao vivo pelo efeito abaixo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing])

  useEffect(() => {
    met.current?.setBpm(bpm)
  }, [bpm])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') onClose()
      if (e.code === 'ArrowRight') setStep((s) => Math.min(moves.length, s + 1))
      if (e.code === 'ArrowLeft') setStep((s) => Math.max(0, s - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [moves.length, onClose])

  const go = (n: number) => {
    setPlaying(false)
    stepRef.current = Math.min(moves.length, Math.max(0, n))
    setStep(stepRef.current)
  }

  const current = step < moves.length ? fingertricks[step] : undefined
  const done = moves.slice(0, step).join(' ')
  const stickering = stickeringFor(alg)

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 sm:p-8" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={alg.name}
        className="w-full max-w-4xl rounded-lg border border-line bg-bg"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <p className="text-xs text-muted">
              {puzzleMeta(alg.puzzle).label} · {alg.category}
            </p>
            <h2 className="text-xl font-medium">{alg.name}</h2>
          </div>
          <div className="flex gap-2">
            <button className={mastered ? 'rounded-md border border-ok bg-ok/10 px-3 py-1.5 text-sm text-ok' : btn} onClick={onToggleMastered}>
              {mastered ? 'Dominado' : 'Marcar como dominado'}
            </button>
            <button className={btn} onClick={onClose}>
              Fechar
            </button>
          </div>
        </header>

        <div className="grid gap-5 p-5 md:grid-cols-[320px_minmax(0,1fr)]">
          <div className="space-y-3">
            {diagramFor(alg) && (
              <div className="flex justify-center overflow-hidden rounded-lg border border-line bg-bg">
                <img src={diagramFor(alg)} alt={`Diagrama de ${alg.name}`} className="h-44 w-auto rounded" />
              </div>
            )}
            <div className="rounded-lg border border-line bg-panel p-2">
              <TwistyView puzzle={puzzleMeta(alg.puzzle).twisty} setupAlg={setup} alg={done} stickering={stickering} visualization={view} height={280} />
            </div>
            <div className="flex gap-2">
              <button className={view === '2D' ? 'rounded-md border border-accent bg-accent/10 px-3 py-1.5 text-sm text-accent' : btn} onClick={() => setView('2D')}>
                2D
              </button>
              <button className={view === '3D' ? 'rounded-md border border-accent bg-accent/10 px-3 py-1.5 text-sm text-accent' : btn} onClick={() => setView('3D')}>
                3D
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs text-muted">
                  Algoritmo {variants.length > 1 ? `${vi + 1}/${variants.length}` : ''}
                </h3>
                {variants.length > 1 && (
                  <button
                    className={btn}
                    onClick={() => {
                      setVi((v) => (v + 1) % variants.length)
                      setStep(0)
                      stepRef.current = 0
                      setPlaying(false)
                    }}
                  >
                    Mudar algoritmo
                  </button>
                )}
              </div>
              <p className="break-words font-mono text-base leading-relaxed">{algText}</p>
              {vi > 0 && <p className="mt-1 text-xs text-muted">O vídeo mostra o algoritmo principal (1/{variants.length}).</p>}
              {alg.setupAlg && (
                <p className="mt-2 break-words font-mono text-sm text-muted">
                  Setup: <span className="text-ink">{alg.setupAlg}</span>
                </p>
              )}
            </div>

            <div>
              <h3 className="mb-1 text-xs text-muted">Pegada inicial</h3>
              <p className="text-sm leading-relaxed">{alg.homeGrip}</p>
            </div>

            <div>
              <h3 className="mb-1 text-xs text-muted">Triggers</h3>
              {alg.triggers.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {alg.triggers.map((t) => (
                    <span key={t} className="rounded-full border border-accent/50 px-2.5 py-0.5 font-mono text-xs text-accent">
                      {t}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">Nenhum trigger conhecido neste algoritmo.</p>
              )}
            </div>
          </div>
        </div>

        {/* vídeo de fingertricks */}
        <section className="border-t border-line p-5">
          <h3 className="mb-3 text-sm font-medium text-muted">Vídeo de fingertricks</h3>
          {videoUrl && (youtubeEmbed(videoUrl) || isDirectVideo(videoUrl)) ? (
            <div className="space-y-2">
              <div className="aspect-video w-full max-w-2xl overflow-hidden rounded-lg border border-line bg-black">
                {youtubeEmbed(videoUrl) ? (
                  <iframe
                    src={youtubeEmbed(videoUrl) ?? ''}
                    title={`Fingertricks ${alg.name}`}
                    className="size-full"
                    allow="accelerometer; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video src={videoUrl} controls loop muted autoPlay playsInline className="size-full" />
                )}
              </div>
              <button className="text-xs text-muted hover:text-bad" onClick={() => onSaveVideo('')}>
                Remover vídeo deste caso
              </button>
            </div>
          ) : (
            <p className="text-sm text-muted">Nenhum vídeo salvo para este caso.</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {jpermLinks(alg).map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={btn}>
                {l.label}
              </a>
            ))}
          </div>
          <form
            className="mt-3 flex max-w-2xl gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (videoDraft.trim()) {
                onSaveVideo(videoDraft.trim())
                setVideoDraft('')
              }
            }}
          >
            <input
              type="url"
              value={videoDraft}
              onChange={(e) => setVideoDraft(e.target.value)}
              placeholder="Cole o link do YouTube (ou .mp4) do vídeo deste caso"
              className="min-w-0 flex-1 rounded-md border border-line bg-panel px-3 py-1.5 text-sm placeholder:text-muted focus:border-accent focus:outline-none"
            />
            <button type="submit" className={btn}>
              Salvar vídeo
            </button>
          </form>
        </section>

        {/* player passo a passo */}
        <section className="border-t border-line p-5">
          <div className="mb-3 flex flex-wrap gap-1.5 font-mono text-sm">
            {moves.map((mv, i) => (
              <button
                key={`${mv}-${i}`}
                onClick={() => go(i)}
                className={`rounded border px-2 py-1 ${
                  i === step ? 'border-accent bg-accent/15 text-accent' : i < step ? 'border-line text-muted line-through decoration-zinc-600' : 'border-line text-ink'
                }`}
              >
                {mv}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-line bg-panel p-4">
            {current ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="font-mono text-3xl text-accent">{current.move}</span>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs ${HAND_STYLE[current.hand]}`}>{HAND_LABEL[current.hand]}</span>
                <span className="text-sm">
                  Dedo: <strong className="font-medium">{current.finger}</strong>
                </span>
                <p className="basis-full text-sm text-muted">{current.note}</p>
              </div>
            ) : (
              <p className="text-sm text-muted">{moves.length ? 'Algoritmo concluído. Volte ao início para repetir.' : 'Sem movimentos.'}</p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button className={btn} onClick={() => go(step - 1)} disabled={step === 0}>
              Anterior
            </button>
            <button
              className="rounded-md border border-accent bg-accent/10 px-4 py-1.5 text-sm text-accent"
              onClick={() => setPlaying((p) => !p)}
              disabled={!moves.length}
            >
              {playing ? 'Pausar' : 'Play'}
            </button>
            <button className={btn} onClick={() => go(step + 1)} disabled={step >= moves.length}>
              Próximo
            </button>
            <button className={btn} onClick={() => go(0)} disabled={step === 0 && !playing}>
              Reiniciar
            </button>
            <label className="ml-auto flex items-center gap-3 text-sm">
              <span className="text-muted">BPM</span>
              <input type="range" min={40} max={240} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-40" />
              <span className="w-10 font-mono tabular-nums">{bpm}</span>
            </label>
          </div>
          <p className="mt-3 text-xs text-muted">
            Dedos seguem a pegada padrão do puzzle; adapte à sua. Setas ← → navegam, Esc fecha. Cada batida do metrônomo avança um movimento.
          </p>
        </section>
      </div>
    </div>
  )
}
