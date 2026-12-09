import type { AlgCase } from '../types/cube'

/**
 * Vídeos padrão por caso (id do caso -> URL do YouTube ou .mp4).
 * Já mapeados: clipes de OLL/PLL do 3x3 em public/videos. Para outros casos, cole aqui
 * o link do vídeo ou use o campo "Vídeo" dentro do modal (fica salvo no localStorage e entra no backup).
 */
const base = (import.meta.env.BASE_URL ?? '/').replace(/\/?$/, '/')
const clip = (name: string) => `${base}videos/${name}.mp4`

const PLL_CLIPS = ['aa', 'ab', 'e', 'f', 'ga', 'gb', 'gc', 'gd', 'h', 'ja', 'jb', 'na', 'nb', 'ra', 'rb', 't', 'ua', 'ub', 'v', 'y', 'z']
const PLL_BASIC = ['aa', 'ab', 'e', 'ua', 'ub', 'h', 'z']
/** 2-Look OCLL: nome do caso -> número do OLL completo */
const OCLL_TO_OLL: Record<string, number> = { sune: 27, 'anti-sune': 26, h: 21, pi: 22, u: 23, t: 24, l: 25 }

function buildVideos(): Record<string, string> {
  const v: Record<string, string> = {}
  for (const c of PLL_CLIPS) v[`3x3:advanced:pll:${c}`] = clip(`pll-${c}`)
  for (const c of PLL_BASIC) v[`3x3:basic:pll-2-look:${c}`] = clip(`pll-${c}`)
  for (let n = 1; n <= 57; n++) v[`3x3:advanced:oll:oll-${String(n).padStart(2, '0')}`] = clip(`oll-${String(n).padStart(2, '0')}`)
  for (const [k, n] of Object.entries(OCLL_TO_OLL)) v[`3x3:basic:oll-ocll:${k}`] = clip(`oll-${String(n).padStart(2, '0')}`)
  v['3x3:basic:oll-cruz:linha'] = clip('oll-45')
  return v
}

export const VIDEOS: Record<string, string> = buildVideos()

/** Converte uma URL do YouTube em URL de embed; devolve null se não for YouTube. */
export function youtubeEmbed(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/)
  if (!m) return null
  const t = url.match(/[?&]t=(\d+)/)
  return `https://www.youtube-nocookie.com/embed/${m[1]}${t ? `?start=${t[1]}` : ''}`
}

export const isDirectVideo = (url: string): boolean => /\.(mp4|webm|ogg)(\?.*)?$/i.test(url)

/** Links úteis do J Perm para casos de OLL/PLL do 3x3 (sem IDs inventados: abre a busca/página oficial). */
export function jpermLinks(c: AlgCase): Array<{ label: string; href: string }> {
  if (c.puzzle !== '3x3') return []
  const isOll = c.category.startsWith('OLL')
  const isPll = c.category.startsWith('PLL')
  if (!isOll && !isPll) return []
  const kind = isOll ? 'OLL' : 'PLL'
  const q = encodeURIComponent(isOll ? `J Perm ${c.name} OLL fingertricks` : `J Perm ${c.name} perm PLL fingertricks`)
  return [
    { label: `Buscar vídeo no YouTube`, href: `https://www.youtube.com/results?search_query=${q}` },
    { label: `Página ${kind} do J Perm`, href: `https://jperm.net/algs/${kind.toLowerCase()}` },
    { label: 'Guia de fingertricks do J Perm', href: 'https://jperm.net/3x3/fingertricks' },
  ]
}

/** Imagem do diagrama do caso, extraída do próprio vídeo (public/diagrams). */
export function diagramFor(c: AlgCase): string | undefined {
  const url = VIDEOS[c.id]
  if (!url || !url.includes('/videos/')) return undefined
  return url.replace('/videos/', '/diagrams/').replace(/\.mp4$/, '.webp')
}
