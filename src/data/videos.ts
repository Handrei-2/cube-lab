import type { AlgCase } from '../types/cube'

/**
 * Vídeos padrão por caso (id do caso -> URL do YouTube ou .mp4).
 * Cole aqui os links dos vídeos de fingertricks do J Perm, ou use o campo
 * "Vídeo" dentro do modal (fica salvo no localStorage e entra no backup).
 */
export const VIDEOS: Record<string, string> = {}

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
