// Precalcula los trazados SVG de costa (Natural Earth 50m vía world-atlas)
// para cada pecio: vista amplia (incluye el pecio anterior, para la ruta
// discontinua como en la competencia) y vista cercana.
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire("D:/apex_tmp/cima-salvaje-mordida/package.json");
const d3 = require("d3-geo");
const topojson = require("topojson-client");

const topo = JSON.parse(fs.readFileSync("D:/apex_tmp/cima-salvaje-mordida/node_modules/world-atlas/land-50m.json", "utf8"));
const land = topojson.feature(topo, topo.objects.land);
const topo110 = JSON.parse(fs.readFileSync("D:/apex_tmp/cima-salvaje-mordida/node_modules/world-atlas/land-110m.json", "utf8"));
const land110 = topojson.feature(topo110, topo110.objects.land);

export const WRECKS = [
  ["RMS Lusitania", 51.42, -8.55],
  ["HMHS Britannic", 37.7, 24.28],
  ["SS Thistlegorm", 27.81, 33.92],
  ["MV Le Joola", 13.1, -17.0],
  ["MV Goya", 55.3, 18.2],
  ["MV Doña Paz", 12.9, 121.9],
  ["Bretagne", 35.72, -0.68],
  ["USS Utah", 21.37, -157.96],
  ["U-166", 28.37, -89.8],
  ["K-129", 40.1, 179.5],
  ["HMS Prince of Wales", 3.55, 104.47],
  ["RMS Titanic", 41.73, -49.95],
  ["SS Andrea Doria", 40.48, -69.85],
  ["SS Kielce", 51.0, 1.25],
];

const W = 1280, H = 720;
const r = (n) => Math.round(n * 10) / 10;

function makeView(centerLon, pts, minSpan, landGeo) {
  const proj = d3.geoMercator().rotate([-centerLon, 0]);
  const mp = { type: "MultiPoint", coordinates: pts };
  proj.fitExtent([[230, 150], [1050, 570]], mp);
  const maxScale = W / ((minSpan * Math.PI) / 180);
  if (proj.scale() > maxScale) proj.scale(maxScale);
  // recentrar en el punto medio de los puntos
  proj.translate([W / 2, H / 2]);
  const c = proj.invert([W / 2, H / 2]);
  const proj2 = d3.geoMercator().rotate([-centerLon, 0]).scale(proj.scale());
  const ps = pts.map((p) => proj2.translate([0, 0])(p));
  const mx = ps.reduce((a, p) => a + p[0], 0) / ps.length;
  const my = ps.reduce((a, p) => a + p[1], 0) / ps.length;
  proj2.translate([W / 2 - mx, H / 2 - my]).clipExtent([[-40, -40], [W + 40, H + 40]]);
  const path = d3.geoPath(proj2);
  const d = (path(landGeo) || "").replace(/(\d+\.\d)\d+/g, "$1");
  const pins = WRECKS.map(([n, la, lo]) => {
    const p = proj2([lo, la]);
    return p && p[0] > -20 && p[0] < W + 20 && p[1] > -20 && p[1] < H + 20 ? { name: n, x: r(p[0]), y: r(p[1]) } : null;
  }).filter(Boolean);
  return { d, pins, proj: proj2 };
}

const out = {};
WRECKS.forEach(([name, lat, lon], i) => {
  const prev = i > 0 ? WRECKS[i - 1] : null;
  let pts = [[lon, lat]];
  let cLon = lon;
  if (prev) {
    let dLon = prev[2] - lon;
    if (dLon > 180) dLon -= 360;
    if (dLon < -180) dLon += 360;
    if (Math.hypot(dLon, prev[1] - lat) < 80) {
      pts = [[prev[2], prev[1]], [lon, lat]];
      cLon = lon + dLon / 2;
    }
  }
  const wide = makeView(cLon, pts, 55, land110);
  const cur = wide.proj([lon, lat]);
  let route;
  if (pts.length === 2) {
    const pv = wide.proj(pts[0]);
    route = { x1: r(pv[0]), y1: r(pv[1]), x2: r(cur[0]), y2: r(cur[1]), fromPrev: true };
  } else route = { x1: r(cur[0] - 380), y1: r(cur[1] + 170), x2: r(cur[0]), y2: r(cur[1]), fromPrev: false };

  const zoom = makeView(lon, [[lon, lat]], 11, land);
  const zc = zoom.proj([lon, lat]);
  out[name] = {
    wide: { d: wide.d, pins: wide.pins, cur: { x: r(cur[0]), y: r(cur[1]) }, route },
    zoom: { d: zoom.d, cur: { x: r(zc[0]), y: r(zc[1]) } },
  };
  console.log(name, "wide", wide.d.length, "zoom", zoom.d.length, "route", JSON.stringify(route));
});

fs.writeFileSync("src/ref/maps.json", JSON.stringify(out));
