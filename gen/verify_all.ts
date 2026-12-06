import { puzzles } from 'cubing/puzzles'
import { ALGS } from '../src/data/index'
const ids: Record<string, string> = { '3x3': '3x3x3', '2x2': '2x2x2', '2x2-bld': '2x2x2', skewb: 'skewb', pyraminx: 'pyraminx', megaminx: 'megaminx', sq1: 'square1' }
const seen = new Set<string>()
let bad = 0
for (const [p, list] of Object.entries(ALGS)) {
  const kp = await puzzles[ids[p]].kpuzzle()
  const c: Record<string, number> = {}
  for (const a of list) {
    if (seen.has(a.id)) { console.log('DUP id', a.id); bad++ }
    seen.add(a.id)
    if (a.fingertricks.length === 0) { console.log('no fingertricks', a.id); bad++ }
    try { kp.algToTransformation(a.alg) } catch (e) { console.log('PARSE FAIL', p, a.name, a.alg); bad++ }
    c[a.level + ' | ' + a.category] = (c[a.level + ' | ' + a.category] ?? 0) + 1
  }
  console.log(p, list.length, JSON.stringify(c))
}
console.log('problems', bad)
