let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function click(c: AudioContext, when: number, freq: number, dur: number, gain: number) {
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = 'square'
  osc.frequency.value = freq
  g.gain.setValueAtTime(0.0001, when)
  g.gain.exponentialRampToValueAtTime(gain, when + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur)
  osc.connect(g).connect(c.destination)
  osc.start(when)
  osc.stop(when + dur + 0.02)
}

/** Bipe curto (alertas de inspeção). */
export function beep(freq = 880, ms = 100, gain = 0.15): void {
  const c = getCtx()
  if (!c) return
  click(c, c.currentTime, freq, ms / 1000, gain)
}

export interface Metronome {
  start: (bpm: number) => void
  setBpm: (bpm: number) => void
  stop: () => void
  isRunning: () => boolean
}

/** Metrônomo com agendamento por lookahead (Web Audio API, sem arquivos externos). */
export function createMetronome(onTick?: (beat: number) => void): Metronome {
  let timer: number | null = null
  let bpm = 100
  let next = 0
  let beat = 0
  const LOOKAHEAD_MS = 25
  const AHEAD_S = 0.12

  const schedule = () => {
    const c = getCtx()
    if (!c) return
    while (next < c.currentTime + AHEAD_S) {
      const accent = beat % 4 === 0
      click(c, next, accent ? 1500 : 1000, 0.045, 0.12)
      const b = beat
      const delay = Math.max(0, (next - c.currentTime) * 1000)
      window.setTimeout(() => {
        if (timer !== null) onTick?.(b)
      }, delay)
      next += 60 / bpm
      beat += 1
    }
  }

  return {
    start(b: number) {
      const c = getCtx()
      if (!c) return
      this.stop()
      bpm = b
      beat = 0
      next = c.currentTime + 0.05
      timer = window.setInterval(schedule, LOOKAHEAD_MS)
      schedule()
    },
    setBpm(b: number) {
      bpm = b
    },
    stop() {
      if (timer !== null) {
        window.clearInterval(timer)
        timer = null
      }
    },
    isRunning: () => timer !== null,
  }
}
