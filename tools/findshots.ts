import fs from "node:fs";
import { TIMELINE } from "../src/ref/timeline";
const S = JSON.parse(fs.readFileSync("data/sentences.json", "utf8"));
const kinds = process.argv.slice(2);
let cur = 0;
S.forEach((sd: any, seg: number) => {
  const segF = Math.round(sd.dur * 30);
  sd.sentences.forEach((s: any, i: number) => {
    const a = i === 0 ? 0 : Math.round(s.start * 30);
    const b = i === sd.sentences.length - 1 ? segF : Math.round(sd.sentences[i + 1].start * 30);
    const shots = TIMELINE[seg][i];
    shots.forEach((sp, j) => {
      const from = a + Math.round(((b - a) * j) / shots.length);
      const to = a + Math.round(((b - a) * (j + 1)) / shots.length);
      if (!kinds.length || kinds.includes(sp.k)) console.log(sp.k, cur + from, cur + to, ((to - from) / 30).toFixed(1));
    });
  });
  cur += segF - 12;
});
