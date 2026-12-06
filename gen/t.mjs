import { puzzles } from 'cubing/puzzles';
const m = await puzzles['megaminx'].kpuzzle(), s = await puzzles['square1'].kpuzzle();
for (const a of ["R","U","F","L","BR","BL","DR","DL","D","R++","D--","U'","R2","U2","y","F2'"]) { try { m.algToTransformation(a); console.log('ok', a); } catch(e){ console.log('NO', a); } }
for (const a of ["(1,0) /","(1,0) / (-1,-1) / (0,1)","/","(3,3) /","(-1,0)"]) { try { s.algToTransformation(a); console.log('ok', a); } catch(e){ console.log('NO', a, String(e).slice(0,50)); } }
