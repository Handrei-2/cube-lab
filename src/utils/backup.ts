export const STORAGE_KEYS = {
  solves: 'cubelab_solves_v1',
  mastered: 'cubelab_mastered_v1',
  drills: 'cubelab_drills_v1',
  videos: 'cubelab_videos_v1',
} as const

interface BackupFile {
  app: 'cubelab-studio'
  version: 1
  exportedAt: string
  data: Record<string, unknown>
}

function readKey(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function exportBackupJson(): void {
  const data: Record<string, unknown> = {}
  for (const key of Object.values(STORAGE_KEYS)) data[key] = readKey(key)
  if (Array.isArray(data[STORAGE_KEYS.videos])) data[STORAGE_KEYS.videos] = {}
  const payload: BackupFile = { app: 'cubelab-studio', version: 1, exportedAt: new Date().toISOString(), data }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `cubelab-backup-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export interface ImportSummary {
  solves: number
  mastered: number
  drills: number
}

/** Valida e grava as três chaves no localStorage. O chamador deve recarregar a página. */
export async function importBackupJson(file: File): Promise<ImportSummary> {
  let parsed: unknown
  try {
    parsed = JSON.parse(await file.text())
  } catch {
    throw new Error('O arquivo não é um JSON válido.')
  }
  const data = (parsed as Partial<BackupFile> | null)?.data
  if (!data || typeof data !== 'object') throw new Error('Arquivo de backup do CubeLab não reconhecido.')
  const pick = (key: string): unknown[] => {
    const v = (data as Record<string, unknown>)[key]
    if (v === undefined) return []
    if (!Array.isArray(v)) throw new Error(`Chave ${key} inválida: esperado uma lista.`)
    return v
  }
  const solves = pick(STORAGE_KEYS.solves)
  const mastered = pick(STORAGE_KEYS.mastered)
  const drills = pick(STORAGE_KEYS.drills)
  window.localStorage.setItem(STORAGE_KEYS.solves, JSON.stringify(solves))
  window.localStorage.setItem(STORAGE_KEYS.mastered, JSON.stringify(mastered))
  window.localStorage.setItem(STORAGE_KEYS.drills, JSON.stringify(drills))
  const videos = (data as Record<string, unknown>)[STORAGE_KEYS.videos]
  if (videos && typeof videos === 'object' && !Array.isArray(videos)) window.localStorage.setItem(STORAGE_KEYS.videos, JSON.stringify(videos))
  return { solves: solves.length, mastered: mastered.length, drills: drills.length }
}
