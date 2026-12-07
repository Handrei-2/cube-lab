import { useEffect, useRef } from 'react'
import { TwistyPlayer } from 'cubing/twisty'
import type { AlgCase } from '../types/cube'

interface Props {
  /** valor do puzzle do cubing.js: 3x3x3, 2x2x2, skewb, pyraminx, megaminx, square1 */
  puzzle: string
  alg?: string
  setupAlg?: string
  visualization?: '2D' | '3D' | 'experimental-2D-LL'
  stickering?: string
  height?: number
}

/**
 * Cria o TwistyPlayer de forma imperativa. Usar <twisty-player> direto no JSX
 * falha no React 19 (as propriedades são atribuídas antes do elemento estar pronto
 * e o player fica vazio).
 */
export default function TwistyView({ puzzle, alg = '', setupAlg = '', visualization = '3D', stickering, height = 280 }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<TwistyPlayer | null>(null)

  useEffect(() => {
    const p = new TwistyPlayer({
      puzzle: puzzle as never,
      visualization,
      controlPanel: 'none',
      background: 'none',
      hintFacelets: 'none',
      experimentalSetupAlg: setupAlg,
      alg,
      experimentalStickering: (stickering ?? 'full') as never,
    })
    p.style.width = '100%'
    p.style.height = `${height}px`
    host.current?.appendChild(p)
    player.current = p
    return () => {
      p.remove()
      player.current = null
    }
    // o player é recriado só quando muda o tipo de puzzle, a visualização ou a altura
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle, visualization, height])

  useEffect(() => {
    const p = player.current
    if (!p) return
    p.experimentalSetupAlg = setupAlg
    p.alg = alg
    p.experimentalStickering = (stickering ?? 'full') as never
    p.jumpToEnd({ flash: false })
  }, [alg, setupAlg, stickering, puzzle, visualization, height])

  return <div ref={host} style={{ width: '100%', height }} />
}

/**
 * O stickering do cubing.js identifica as peças pela orientação padrão (branco em cima).
 * Como exibimos amarelo em cima (z2), ele destacaria as camadas erradas, então ficamos
 * com o cubo completo colorido.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function stickeringFor(_c: AlgCase): string | undefined {
  return undefined
}
