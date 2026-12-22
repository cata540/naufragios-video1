// imprime cada plano con su tiempo absoluto
import fs from 'node:fs';
const S = JSON.parse(fs.readFileSync('data/sentences.json','utf8'));
let cur=0; const starts=[];
S.forEach(sd=>{starts.push(cur); cur+=Math.round(sd.dur*30)-12;});
console.log(JSON.stringify(starts));
