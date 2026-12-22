/* 조선 타임슬립 마을 3D (2026-12-01 감독님 "지도에서 조선시대 타임슬립 어때 재밌겠네 거기는 조선인거야 유나모드에서") — tower3d_floor.js 층 정의, 유나 모드로만 감
   지도에서 "조선 시대"를 누르면 타임슬립해서 여기 아래쪽 홍살문 앞에 섬. 홍살문(시간의 문)으로 다시 나가면 2026년 타워 앞.
   칸 i 0~32 · j 0~24. 먼 쪽(−j)에 큰 집, 카메라 쪽(+j)은 낮게.
   - 먼 쪽 가운데: 크레용궁 (월대 · 붉은 기둥 · 용상 · 일월오봉도)  - 먼 쪽 왼쪽: 서당 (기와집, 마루)  - 먼 쪽 오른쪽: 주막 (초가 · 가마솥 · 평상 · 장독대)
   - 가운데 저잣거리: 방(榜) · 해시계 · 신문고 · 엿장수 · 떡메치기 · 갓 가게
   - 아래 왼쪽 놀이마당: 투호 · 널뛰기 · 제기차기 · 씨름판      - 아래 오른쪽: 우물 · 연못 · 물레방아
   - 아래 가운데: 당산나무 · 장승 · 솟대 · 홍살문 (시간의 문)
   막기: 엔진이 가구 상자(밑면 1.3 아래)로 막음 → 처마·차양은 전부 1.3(40px) 위에. 연못은 W.extraBoxes.
   움직이는 것: 물레방아 · 투호 화살 · 널 · 떡메 · 신문고 · 시간의 문 고리 (animate) */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { kit } from "./floor3d_kit.js";

const PI = Math.PI;
const rnd = k => { const v = Math.sin(k * 12.9898 + 7.13) * 43758.5453; return v - Math.floor(v); };
const EXT = [-0.5, -0.5, 32.5, 24.5];
const GATE = [16, 23.8], SPAWN = [16, 17.8, PI];
const PAL = {i0:10.6, i1:21.4, j0:0.5, j1:5.0, base:8, col:66};
const SD = {i0:1.0, i1:8.4, j0:0.7, j1:5.0, fl:7, wall:56};
const JM = {i0:24.4, i1:31.4, j0:0.7, j1:4.5, wall:54};
const POT = [3.0, 14.9], LINE = [3.0, 18.0];
const NEOL = {ci:7.8, cj:19.2, half:1.55, zp:9};
const TTEOK = [11.3, 9.5], DRUM = [20.2, 7.0], WELL = [24.2, 15.0];
const POND = {ci:28.2, cj:19.5, rx:2.5, ry:1.7};
const WHEEL = {i:30.5, j:16.7, z:36, r:0.95};
const LANT = [[14.2, 8.7], [17.8, 8.7], [14.2, 14.2], [17.8, 14.2], [14.2, 19.2], [17.8, 19.2], [8.6, 12.9], [23.4, 12.9], [26.6, 9.3]];

let K = null, W = null, TK = null;
const X = i => K.X(i), Z = j => K.Z(j), hz = p => K.hz(p);
const H = px => px / 31.1;
const D = (l, d) => [l, d];
const B = (i, j, w, d, h, col, z0 = 0, o = {}) => K.B(i, j, w, d, h, col, z0, o);
const GIWA = D("#5E646B", "#2B2F35"), GIWA2 = D("#4B5057", "#22262B"), RIDGE = D("#E9E4D8", "#6A665E"),
  RED = D("#B5483A", "#5E2620"), REDD = D("#8E3329", "#481C17"), DAN = D("#3E8E7A", "#22483F"), DAN2 = D("#2F6E8C", "#1C3E50"),
  GOLD = D("#E8C36A", "#B8964A"), WOOD = D("#9A6B45", "#4E3626"), WOODL = D("#C99B6B", "#66503A"), WOODD = D("#6E4A30", "#38261A"),
  PLASTER = D("#F4EEE2", "#5C574F"), MUD = D("#D9B98F", "#5E4E3C"), STRAW = D("#DDB95E", "#6E5A2E"), STRAW2 = D("#CFA94C", "#5E4C26"),
  STONE = D("#CFC8BC", "#4C4842"), STONE2 = D("#B9B1A3", "#403C37"), IRON = D("#3A3D42", "#24262A"), HANJI = D("#FFF8E8", "#6A6456"),
  PINE = D("#3F7A55", "#1F3E2C"), PINE2 = D("#4F8E62", "#264A34"), LEAF = D("#8CC478", "#34502E"), LEAF2 = D("#A9D48E", "#3E5A38"),
  BARK = D("#8A5A3C", "#4A3222"), JAR = D("#6B4A38", "#35251C"), WHITE = D("#FFFFFF", "#8A847C"), BRONZE = D("#B08D57", "#5A482E"),
  INDIGO = D("#3D5A8C", "#22324E"), INK = "#2A2A28";
const OBANG = ["#E05A4A", "#F2C94C", "#4E8FD0", "#F4F1EA", "#3F8F7A"];
const SILK = ["#F4A7B9", "#F6E39A", "#A8DCC8", "#A9CBEA", "#C8B4D0", "#F9C99B"];
const LG = [];
const myGeo = g => { LG.push(g); return g; };
function rod(a, b, r, col, cls = "s", seg = 8){
  const A = new THREE.Vector3(X(a[0]), hz(a[2]), Z(a[1])), C2 = new THREE.Vector3(X(b[0]), hz(b[2]), Z(b[1])), len = A.distanceTo(C2); if(len < 1e-4) return;
  const o = K.sm(K.cyl(r, r, len, seg), col, (A.x + C2.x) / 2, (A.y + C2.y) / 2, (A.z + C2.z) / 2, null, cls); o.lookAt(C2); o.rotateX(PI / 2); return o;
}
const ball = (i, j, zp, r, col, cls = "m", seg = 12) => K.sm(K.sph(r, seg, Math.max(6, seg * 0.75 | 0)), col, X(i), hz(zp), Z(j), null, cls);
const disc = (i, j, r, zp, hp, col, cls = "m", seg = 20) => { const Hh = Math.max(0.006, hz(hp)); return K.sm(K.cyl(r, r, Hh, seg), col, X(i), hz(zp) + Hh / 2, Z(j), null, cls); };
const post = (i, j, r, hp, col, z0 = 0, cls = "m", seg = 10) => K.sm(K.cyl(r, r, hz(hp), seg), col, X(i), hz(z0) + hz(hp) / 2, Z(j), null, cls);
const egg = (id, at, emo, lines) => ({id, at, emo, lines});
const gl = (i, j, zp, rpx, col, a) => { const g = {p:new THREE.Vector3(X(i), hz(zp), Z(j)), s:rpx / 31.3 * 2, c:new THREE.Color(col), a}; W.glows.push(g); return g; };
const block = (i0, j0, i1, j1, top) => W.extraBoxes.push([X(i0), Z(j0), X(i1), Z(j1), 0.02, top]);
/* 정점 색 한 덩어리 (움직이는 물건, 낮·밤 두 벌) */
function Merge(){
  const parts = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  return {
    add(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = null){ e.set(rx, ry, rz); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, y, z), q, s ? new THREE.Vector3(...s) : new THREE.Vector3(1, 1, 1)); parts.push({g, c:K.cp(col), m:m4.clone()}); },
    geo(){
      const gs = parts.map(p => { const g = p.g.index ? p.g.toNonIndexed() : p.g.clone(); Object.keys(g.attributes).forEach(k => { if(k !== "position" && k !== "normal") g.deleteAttribute(k); });
        g.applyMatrix4(p.m); const n = g.attributes.position.count, a = new Float32Array(n * 3), b = new Float32Array(n * 3), cl = new THREE.Color(p.c[0]), cd = new THREE.Color(p.c[1]);
        for(let k = 0; k < n; k++){ a.set([cl.r, cl.g, cl.b], k * 3); b.set([cd.r, cd.g, cd.b], k * 3); }
        g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.userData = {d:b}; return g; });
      const out = mergeGeometries(gs, false), L = out.attributes.color.array.slice(), Dk = new Float32Array(L.length); let off = 0;
      gs.forEach(g => { Dk.set(g.userData.d, off); off += g.userData.d.length; g.dispose(); }); out.userData = {L, D:Dk}; return out;
    }};
}
function dynMesh(g){ const m = new THREE.Mesh(g, K.cutaway(new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.6}))); m.castShadow = true; K.R.scene.add(m); W.recolor.push(m); return m; }

/* ---------- 한옥 지붕: 용마루에서 양쪽으로 내려오다 처마 귀가 들림. 골마다 띠를 나눠 두 색으로 (기왓골·이엉 결) ---------- */
function roof(i0, j0, i1, j1, z0, rise, o = {}){
  const bands = o.bands || Math.max(8, Math.round((i1 - i0) / 0.4)), nv = o.nv || 12, hip = o.hip ?? 0.3, lift = o.lift ?? 6, sag = o.sag ?? 1.3, th = o.th ?? 4, round = !!o.round, rib = o.rib ?? 1.3;
  const ci = (i0 + i1) / 2, cj = (j0 + j1) / 2, hw = (i1 - i0) / 2, hd = (j1 - j0) / 2;
  const zAt = (u, v) => { const au = Math.abs(u), av = Math.abs(v); let s = 1 - av; if(hip > 0) s = Math.min(s, (1 - au) / hip); s = Math.max(0, s);
    return z0 + rise * (round ? Math.sin(s * PI / 2) : Math.pow(s, sag)) + lift * au ** 3 * av ** 2; };
  const P = (u, v, dz) => [X(ci + u * hw), hz(zAt(u, v) + dz), Z(cj + v * hd)];
  const mk = par => { const pos = [], idx = []; let n = 0;
    const quad = (a, b, c, d, both) => { pos.push(...a, ...b, ...c, ...d); idx.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; if(both){ pos.push(...a, ...b, ...c, ...d); idx.push(n, n + 2, n + 1, n, n + 3, n + 2); n += 4; } };
    for(let b = par; b < bands; b += 2){ const u0 = -1 + 2 * b / bands, u1 = -1 + 2 * (b + 1) / bands, up = par ? 0 : rib;
      for(let q = 0; q < nv; q++){ const v0 = -1 + 2 * q / nv, v1 = -1 + 2 * (q + 1) / nv;
        quad(P(u0, v0, up), P(u0, v1, up), P(u1, v1, up), P(u1, v0, up));           // 윗면 (+y)
        quad(P(u0, v0, -th), P(u1, v0, -th), P(u1, v1, -th), P(u0, v1, -th));       // 아랫면 (−y)
        if(b === 0) quad(P(u0, v0, up), P(u0, v1, up), P(u0, v1, -th), P(u0, v0, -th), true);
        if(b === bands - 1) quad(P(u1, v0, up), P(u1, v1, up), P(u1, v1, -th), P(u1, v0, -th), true); }
      [-1, 1].forEach(v => quad(P(u0, v, up), P(u1, v, up), P(u1, v, -th), P(u0, v, -th), true)); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return myGeo(g); };
  K.sm(mk(0), o.c1 || GIWA, 0, 0, 0, null, "m"); K.sm(mk(1), o.c2 || GIWA2, 0, 0, 0, null, "m");
  const rl = hw * (1 - hip);
  if(o.ridge !== false){ B(ci - rl - 0.12, cj - 0.1, rl * 2 + 0.24, 0.2, o.ridgeH ?? 4, o.rc || RIDGE, z0 + rise + rib - 0.5, {r:0.04});
    if(!round) [-1, 1].forEach(s => B(ci + s * (rl + 0.12) - 0.1, cj - 0.13, 0.2, 0.26, 8, o.c2 || GIWA2, z0 + rise + rib - 0.5, {r:0.05})); }
  if(!round && hip > 0) [-1, 1].forEach(su => [-1, 1].forEach(sv => rod([ci + su * rl, cj, z0 + rise + 1], [ci + su * hw * 0.985, cj + sv * hd * 0.985, zAt(su, sv) + 2], 0.07, o.rc || RIDGE, "m", 6)));
  return zAt;
}
/* 벽에 붙는 그림 (정면 = +j 쪽을 봄) */
const PXW = 34;
function wallArt(i0, i1, j, z0, z1, draw, axis = "i"){
  const len = Math.abs(i1 - i0), hgt = hz(z1 - z0), wpx = Math.max(8, Math.round(len * PXW)), hpx = Math.max(8, Math.round(hgt * PXW));
  if(axis === "i") K.decal(wpx, hpx, draw, len, hgt, "i", (i0 + i1) / 2, j, hz((z0 + z1) / 2));
  else K.decal(wpx, hpx, draw, len, hgt, axis, j, (i0 + i1) / 2, hz((z0 + z1) / 2));   // axis "j"·"-j": i0·i1 = j 범위, j = i 자리
}
const lattice = (c, w, h, dark) => { c.fillStyle = dark ? "#8A8474" : "#FFF8E8"; c.fillRect(0, 0, w, h); c.strokeStyle = dark ? "#3A2A1E" : "#8A5A3C"; c.lineWidth = 1.6; c.strokeRect(1, 1, w - 2, h - 2); c.lineWidth = 1;
  c.beginPath(); for(let x = w / 6; x < w - 1; x += w / 6){ c.moveTo(x, 0); c.lineTo(x, h); } for(let y = h / 5; y < h - 1; y += h / 5){ c.moveTo(0, y); c.lineTo(w, y); } c.stroke(); };
const stones = seed => (c, w, h, dark) => { c.clearRect(0, 0, w, h); let k = seed;
  for(let y = 2; y < h - 1; y += 8){ let x = -rnd(k++) * 8; while(x < w){ const sw = 9 + rnd(k++) * 9, t = rnd(k++);
      c.fillStyle = dark ? `rgba(${70 + t * 26 | 0},${66 + t * 24 | 0},${60 + t * 22 | 0},.9)` : `rgba(${176 + t * 44 | 0},${168 + t * 42 | 0},${154 + t * 40 | 0},.95)`;
      c.beginPath(); c.roundRect(x + 0.8, y + 0.6, sw - 1.6, 6.6, 3); c.fill(); x += sw; } } };

/* ---------- 바닥 그림 ---------- */
function paint(c, dark){
  const v = (l, d) => dark ? d : l;
  const rect = (i0, j0, i1, j1, col) => { c.fillStyle = col; c.fillRect(i0, j0, i1 - i0, j1 - j0); };
  const rr = (i0, j0, i1, j1, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(i0, j0, i1 - i0, j1 - j0, r); c.fill(); };
  const ell = (i, j, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(i, j, rx, ry, 0, 0, 7); c.fill(); };
  const line = (i0, j0, i1, j1, col, w = 0.02) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(i0, j0); c.lineTo(i1, j1); c.stroke(); };
  const glow = (i, j, r, c0) => { const g = c.createRadialGradient(i, j, 0, i, j, r); g.addColorStop(0, c0); g.addColorStop(1, "rgba(255,220,160,0)"); c.fillStyle = g; c.beginPath(); c.arc(i, j, r, 0, 7); c.fill(); };
  // 흙 마당 · 풀
  rect(EXT[0], EXT[1], EXT[2], EXT[3], v("#D9C59A", "#4A4234"));
  for(let k = 0; k < 260; k++){ const i = EXT[0] + rnd(k) * 33, j = EXT[1] + rnd(k + 500) * 25; ell(i, j, 0.05 + rnd(k + 9) * 0.1, 0.03 + rnd(k + 5) * 0.05, v("rgba(160,130,90,.18)", "rgba(0,0,0,.2)")); }
  const grass = v("#BFD79C", "#33472E"), grass2 = v("#AECB8A", "#2C3F28");
  [[0.6, 7.3, 2.6, 1.6], [31.4, 10.6, 1.8, 2.4], [0.4, 23.4, 3.6, 1.4], [31.6, 23.2, 3.4, 1.6], [9.4, 1.6, 1.3, 1.9], [22.8, 1.6, 1.2, 1.9], [12.4, 22.2, 2.6, 1.9], [28.4, 19.4, 4.2, 3.3], [30.4, 15.4, 2.2, 2.2], [19.6, 22.2, 1.6, 1.4], [1.2, 12.6, 1.8, 1.2]].forEach(([i, j, rx, ry], k) => ell(i, j, rx, ry, k % 2 ? grass : grass2));
  for(let k = 0; k < 90; k++){ const a = rnd(k + 70) * 7, r = 0.6 + rnd(k + 31) * 0.4, i = POND.ci + Math.cos(a) * (POND.rx + 1.2) * r, j = POND.cj + Math.sin(a) * (POND.ry + 1.1) * r; line(i, j, i + 0.03, j - 0.14, v("rgba(90,140,80,.5)", "rgba(80,120,80,.35)"), 0.025); }
  // 길 (다져진 흙)
  const road = v("#EADBB8", "#544B3C"), edge = v("rgba(150,120,80,.22)", "rgba(0,0,0,.3)");
  rr(14.5, 5.8, 17.5, 24.6, 0.4, road); rr(-0.6, 10.1, 32.6, 12.5, 0.5, road);
  rr(2.2, 5.6, 7.2, 10.4, 0.6, road); rr(24.6, 5.2, 31.0, 10.4, 0.6, road); rr(1.2, 13.6, 10.6, 22.6, 0.8, v("#E4D3AC", "#4E4638"));
  [[14.5, 12.5, 14.5, 24.5], [17.5, 12.5, 17.5, 24.5], [-0.5, 10.1, 14.5, 10.1], [17.5, 10.1, 32.5, 10.1], [-0.5, 12.5, 14.5, 12.5], [17.5, 12.5, 32.5, 12.5]].forEach(q => line(...q, edge, 0.05));
  // 궁 앞 박석
  rect(9.9, 5.9, 22.1, 8.3, v("#D8D1C4", "#4A4640"));
  { let k = 0; for(let j = 5.9; j < 8.3; j += 0.6){ let i = 9.9 - rnd(k++) * 0.5; while(i < 22.1){ const w = 0.6 + rnd(k++) * 0.6; c.strokeStyle = v("rgba(120,110,95,.4)", "rgba(0,0,0,.35)"); c.lineWidth = 0.03; c.strokeRect(Math.max(9.9, i), j, Math.min(w, 22.1 - Math.max(9.9, i)), 0.6); i += w; } } }
  // 놀이마당: 투호 줄 · 제기 동그라미 · 씨름판 모래
  line(LINE[0] - 0.7, LINE[1] + 0.4, LINE[0] + 0.7, LINE[1] + 0.4, v("#FFFFFF", "rgba(240,240,240,.6)"), 0.07);
  ell(POT[0], POT[1], 0.75, 0.55, v("rgba(200,90,70,.18)", "rgba(200,90,70,.15)"));
  c.strokeStyle = v("rgba(255,255,255,.8)", "rgba(240,240,240,.4)"); c.lineWidth = 0.05; c.beginPath(); c.arc(8.8, 15.4, 0.85, 0, 7); c.stroke();
  ell(4.2, 21.2, 1.45, 1.45, v("#F6ECD0", "#5E5646")); for(let k = 0; k < 40; k++) ell(4.2 + (rnd(k + 3) - 0.5) * 2.3, 21.2 + (rnd(k + 8) - 0.5) * 2.3, 0.04, 0.03, v("rgba(190,160,110,.35)", "rgba(0,0,0,.25)"));
  // 연못 · 개울
  c.strokeStyle = v("#9CCBE6", "#2E4C66"); c.lineWidth = 0.42; c.lineCap = "round"; c.beginPath(); c.moveTo(WHEEL.i, WHEEL.j + 0.2); c.quadraticCurveTo(30.6, 18.2, 29.6, 18.6); c.stroke();
  ell(POND.ci, POND.cj, POND.rx + 0.12, POND.ry + 0.12, v("#C9C0B0", "#3E3A35"));
  { const g = c.createRadialGradient(POND.ci, POND.cj, 0.2, POND.ci, POND.cj, POND.rx); g.addColorStop(0, v("#8FC6E4", "#274860")); g.addColorStop(1, v("#B6DDEE", "#35566E")); c.fillStyle = g; c.beginPath(); c.ellipse(POND.ci, POND.cj, POND.rx, POND.ry, 0, 0, 7); c.fill(); }
  [[27.2, 19.9, 0.4, "#F28A4A"], [28.9, 19.0, -0.5, "#FFFFFF"], [29.2, 20.2, 2.4, "#F2C94C"]].forEach(([i, j, a, col]) => { c.save(); c.translate(i, j); c.rotate(a); c.globalAlpha = dark ? 0.5 : 0.85; ell(0, 0, 0.2, 0.075, col); c.fillStyle = col; c.beginPath(); c.moveTo(-0.18, 0); c.lineTo(-0.32, -0.08); c.lineTo(-0.32, 0.08); c.fill(); c.restore(); });
  for(let k = 0; k < 5; k++){ c.strokeStyle = v("rgba(255,255,255,.55)", "rgba(200,230,255,.2)"); c.lineWidth = 0.02; c.beginPath(); c.ellipse(POND.ci + (rnd(k + 1) - 0.5) * 3, POND.cj + (rnd(k + 4) - 0.5) * 1.8, 0.3, 0.1, 0, 0.3, 2.6); c.stroke(); }
  // 나무 그늘
  [[12.9, 21.5, 1.7], [9.4, 1.5, 1.0], [22.7, 1.4, 1.0]].forEach(([i, j, r]) => ell(i, j + 0.2, r, r * 0.7, v("rgba(90,80,60,.14)", "rgba(0,0,0,.25)")));
  // 홍살문 앞 시간의 소용돌이
  for(let k = 0; k < 3; k++){ c.strokeStyle = v(`rgba(120,170,255,${0.3 - k * 0.07})`, `rgba(140,190,255,${0.4 - k * 0.1})`); c.lineWidth = 0.05; c.beginPath(); c.ellipse(16, 23.5, 0.5 + k * 0.32, 0.26 + k * 0.17, 0, 0, 7); c.stroke(); }
  if(dark){ LANT.forEach(([i, j]) => glow(i, j, 2.0, "rgba(255,190,120,.22)")); glow(27, 6.6, 3.2, "rgba(255,180,110,.2)"); glow(16, 4.4, 4.2, "rgba(255,210,150,.16)"); glow(4.7, 4.6, 3, "rgba(255,210,150,.16)"); glow(16, 23.2, 2.2, "rgba(140,190,255,.25)"); }
}

/* ---------- 나무 · 초롱 · 담 ---------- */
function pine(i, j, s = 1){
  rod([i, j, 0], [i + 0.12 * s, j, 34 * s], 0.09 * s, BARK, "m", 8); rod([i + 0.12 * s, j, 33 * s], [i - 0.05 * s, j, 62 * s], 0.07 * s, BARK, "m", 8);
  [[0.1, 0, 58, 0.62], [-0.42, 0.1, 50, 0.46], [0.5, -0.1, 49, 0.44], [-0.05, 0.12, 70, 0.5], [0.3, 0.05, 64, 0.36]].forEach(([di, dj, z, r], k) => { const o = ball(i + di * s, j + dj * s, z * s + 8, r * s, k % 2 ? PINE2 : PINE, "m", 12); o.scale.y = 0.42; });
}
function bigTree(i, j){
  K.sm(K.cyl(0.24, 0.36, hz(54), 10), BARK, X(i), hz(27), Z(j), null, "m");
  rod([i, j, 46], [i - 0.7, j + 0.1, 70], 0.1, BARK, "m", 6); rod([i, j, 48], [i + 0.75, j - 0.1, 72], 0.1, BARK, "m", 6);
  [[0, 0, 96, 0.95], [-0.95, 0.1, 82, 0.72], [0.98, -0.05, 84, 0.74], [0.1, 0.55, 78, 0.66], [-0.1, -0.55, 86, 0.7], [-0.5, 0.2, 108, 0.6], [0.55, 0.1, 106, 0.58]].forEach(([di, dj, z, r], k) => ball(i + di, j + dj, z, r, k % 2 ? LEAF2 : LEAF, "m", 14));
  K.sm(K.cyl(0.33, 0.35, hz(3), 12), D("#F4F1EA", "#7A766E"), X(i), hz(30), Z(j), null, "m");   // 금줄
  OBANG.forEach((c, k) => { const a = -0.9 + k * 0.45; B(i + Math.sin(a) * 0.36 - 0.03, j + Math.cos(a) * 0.36, 0.06, 0.02, 12, D(c, K.sh(c, -0.4)[0] || c), 17, {r:0}); });
}
function bamboo(i, j, n = 5){ for(let k = 0; k < n; k++){ const a = i + (rnd(k + i) - 0.5) * 0.6, b = j + (rnd(k + j + 3) - 0.5) * 0.9, hgt = 70 + rnd(k) * 30;
    post(a, b, 0.035, hgt, D("#7FB86E", "#2E4A2E"), 0, "m", 6); [0.55, 0.75, 0.95].forEach((t, q) => { const o = ball(a + (q - 1) * 0.12, b, hgt * t, 0.2, q % 2 ? LEAF : PINE2, "m", 8); o.scale.set(1, 0.35, 0.6); }); } }
function azalea(i, j, s = 1){ [[0, 0, 0.3], [0.24, 0.06, 0.22], [-0.23, 0.05, 0.22]].forEach(([di, dj, r], k) => { const o = ball(i + di * s, j + dj * s, r * 18 * s, r * s, k ? D("#F28DB0", "#6E3A4E") : D("#E86A98", "#5E2E42"), "m", 10); o.scale.y = 0.8; }); }
function lantern(i, j){
  post(i, j, 0.045, 54, WOODD, 0, "m", 8); B(i - 0.03, j - 0.03, 0.42, 0.06, 2.5, WOODD, 52, {r:0.01});
  const x = i + 0.34; post(x, j, 0.008, 5, INK, 46, "s", 4);
  K.sm(K.cyl(0.1, 0.12, hz(7), 12), D("#E05A4A", "#FF8A6A"), X(x), hz(42.5), Z(j), null, "glow"); K.sm(K.cyl(0.12, 0.1, hz(7), 12), D("#4E8FD0", "#7FB6F2"), X(x), hz(35.5), Z(j), null, "glow");
  disc(x, j, 0.11, 46, 1, INK, "s", 10); disc(x, j, 0.09, 31, 1, INK, "s", 10);
  gl(x, j, 39, 30, "#FFC98A", (tm, dk) => dk ? 0.7 + Math.sin(tm * 0.002 + i) * 0.06 : 0);
}
function stoneWall(a0, b0, a1, b1, h = 28, face = null){   // 돌담 + 기와 (축에 나란한 것만). face = 그림을 붙일 면 "i"·"j"·"-j"
  const t = 0.34;
  if(Math.abs(b1 - b0) < 1e-6){ B(a0, b0 - t / 2, a1 - a0, t, h, STONE2, 0, {r:0.03}); B(a0 - 0.02, b0 - t / 2 - 0.08, a1 - a0 + 0.04, t + 0.16, 3.5, GIWA, h, {r:0.05}); B(a0, b0 - 0.07, a1 - a0, 0.14, 2.5, GIWA2, h + 3.5, {r:0.05});
    if(face) wallArt(a0, a1, b0 + t / 2, 0, h, stones(a0 * 7 + 1), "i"); }
  else { B(a0 - t / 2, b0, t, b1 - b0, h, STONE2, 0, {r:0.03}); B(a0 - t / 2 - 0.08, b0 - 0.02, t + 0.16, b1 - b0 + 0.04, 3.5, GIWA, h, {r:0.05}); B(a0 - 0.07, b0, 0.14, b1 - b0, 2.5, GIWA2, h + 3.5, {r:0.05});
    if(face === "j") wallArt(b0, b1, a0 + t / 2, 0, h, stones(b0 * 5 + 3), "j"); else if(face === "-j") wallArt(b0, b1, a0 - t / 2, 0, h, stones(b0 * 5 + 9), "-j"); }
}
function buildWalls(){
  for(let i = EXT[0]; i < EXT[2] - 0.1; i += 6.6) stoneWall(i, -0.3, Math.min(EXT[2], i + 6.6), -0.3, 30, "i");
  for(let j = -0.5; j < 24.0; j += 6.2){ stoneWall(-0.3, j, -0.3, Math.min(24.3, j + 6.2), 30, "j"); stoneWall(32.3, j, 32.3, Math.min(24.3, j + 6.2), 30, "-j"); }
  // 앞: 낮은 싸리 울타리 (홍살문 자리만 틈)
  [[EXT[0], 14.3], [17.7, EXT[2]]].forEach(([a, b]) => { B(a, 24.2, b - a, 0.07, 11, D("#B98F5E", "#5A4630"), 1, {r:0.01});
    for(let i = a + 0.2; i < b; i += 0.9) post(i, 24.23, 0.035, 15, WOODD, 0, "m", 6); B(a, 24.19, b - a, 0.1, 1.5, WOODD, 9, {r:0.01}); });
  // 먼 산 (담 밖)
  [[6, -7.5, 7.5, 0.5, "#9CBFA0", "#24382C"], [17, -9, 9, 0.62, "#86AE94", "#1E3228"], [28, -7.5, 7, 0.48, "#9CBFA0", "#24382C"]].forEach(([i, j, r, sy, l, d]) => { const o = K.sm(K.sph(r, 20, 12), D(l, d), X(i), -0.4, Z(j), null, "m"); o.scale.set(1.25, sy, 0.6); });
}

/* ---------- 크레용궁 ---------- */
function buildPalace(){
  const {i0, i1, j0, j1, base, col} = PAL, ci = (i0 + i1) / 2, top = base + col;
  B(i0 - 0.7, j0 - 0.3, i1 - i0 + 1.4, j1 - j0 + 1.3, 4, STONE2, 0, {r:0.03}); B(i0 - 0.25, j0 - 0.1, i1 - i0 + 0.5, j1 - j0 + 0.65, 4, STONE, 4, {r:0.03});
  [ci - 1.75, ci + 1.55].forEach(i => B(i, 5.3, 0.2, 0.9, 9, STONE2, 0, {r:0.05}));   // 소맷돌
  const cols = [i0 + 0.5, i0 + 2.7, i1 - 2.7, i1 - 0.5];
  cols.forEach(i => { [j1 - 0.4, j0 + 0.4].forEach(j => { post(i, j, 0.15, col, RED, base, "m", 14); disc(i, j, 0.2, base, 2.5, STONE, "m", 12); }); });
  [i0 + 0.5, i1 - 0.5].forEach(i => { post(i, (j0 + j1) / 2, 0.15, col, RED, base, "m", 14); disc(i, (j0 + j1) / 2, 0.2, base, 2.5, STONE, "m", 12); });
  // 뒷벽 · 옆벽 (붉은 벽 + 창살)
  B(i0 + 0.4, j0 + 0.3, i1 - i0 - 0.8, 0.2, col, REDD, base, {r:0.01}); [i0 + 0.4, i1 - 0.6].forEach(i => B(i, j0 + 0.3, 0.2, 2.6, col, REDD, base, {r:0.01}));
  [[i0 + 0.8, i0 + 2.9], [i1 - 2.9, i1 - 0.8]].forEach(([a, b]) => wallArt(a, b, j0 + 0.5, base + 16, base + 52, (c, w, h, dark) => { c.fillStyle = dark ? "#2E5248" : "#4E9E88"; c.fillRect(0, 0, w, h); c.strokeStyle = dark ? "#16302A" : "#2A6656"; c.lineWidth = 1.4; c.beginPath(); for(let x = 0; x <= w; x += w / 7){ c.moveTo(x, 0); c.lineTo(x, h); } for(let y = 0; y <= h; y += h / 6){ c.moveTo(0, y); c.lineTo(w, y); } c.stroke(); }));
  // 일월오봉도
  wallArt(ci - 2.3, ci + 2.3, j0 + 0.5, base + 8, base + 60, (c, w, h, dark) => {
    c.fillStyle = dark ? "#1A2A48" : "#2F4E7E"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#E85A4A"; c.beginPath(); c.arc(w * 0.74, h * 0.2, h * 0.085, 0, 7); c.fill(); c.fillStyle = "#FDFBF2"; c.beginPath(); c.arc(w * 0.26, h * 0.2, h * 0.085, 0, 7); c.fill();
    [[0.1, 0.5], [0.3, 0.4], [0.5, 0.24], [0.7, 0.4], [0.9, 0.5]].forEach(([x, y], k) => { const cx = w * x, ty = h * y, bw = w * 0.15;
      c.fillStyle = k % 2 ? (dark ? "#24506A" : "#3A7EA8") : (dark ? "#245244" : "#3E8E6E"); c.beginPath(); c.moveTo(cx - bw, h * 0.8); c.quadraticCurveTo(cx - bw * 0.35, ty + h * 0.12, cx, ty); c.quadraticCurveTo(cx + bw * 0.35, ty + h * 0.12, cx + bw, h * 0.8); c.fill();
      c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, ty + 4); c.lineTo(cx, h * 0.72); c.stroke(); });
    c.fillStyle = dark ? "#1E3C5C" : "#3A6EA5"; c.fillRect(0, h * 0.78, w, h * 0.22); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1;
    for(let y = h * 0.84; y < h; y += h * 0.07) for(let x = (y * 3 | 0) % 9; x < w; x += 12){ c.beginPath(); c.arc(x, y, 5, PI, 0); c.stroke(); }
    [[0.06, 1], [0.94, -1]].forEach(([x]) => { c.fillStyle = "#8A4A2A"; c.fillRect(w * x - 2, h * 0.5, 4, h * 0.34); c.fillStyle = dark ? "#1E4A32" : "#2E6E4A"; [[0, 0.46], [-0.03, 0.56], [0.03, 0.6]].forEach(([dx, y]) => { c.beginPath(); c.ellipse(w * (x + dx), h * y, w * 0.045, h * 0.06, 0, 0, 7); c.fill(); }); });
    c.strokeStyle = dark ? "#8A6E34" : "#E8C36A"; c.lineWidth = 3; c.strokeRect(1.5, 1.5, w - 3, h - 3); });
  // 용상
  B(ci - 1.2, 1.25, 2.4, 1.55, 4, RED, base, {r:0.03}); B(ci - 1.2, 2.7, 2.4, 0.1, 5, GOLD, base, {r:0.02});
  B(ci - 0.5, 1.75, 1.0, 0.75, 12, REDD, base + 4, {r:0.05}); B(ci - 0.6, 1.58, 1.2, 0.16, 36, RED, base + 4, {r:0.04}); B(ci - 0.66, 1.55, 1.32, 0.2, 3.5, GOLD, base + 40, {r:0.03});
  [-0.6, 0.48].forEach(d => B(ci + d, 1.7, 0.12, 0.8, 20, RED, base + 4, {r:0.04})); B(ci - 0.42, 1.8, 0.84, 0.62, 2, D("#F2C94C", "#8A7430"), base + 16, {r:0.08});
  [ci - 1.9, ci + 1.9].forEach(i => { post(i, 2.2, 0.04, 40, GOLD, base, "s", 8); K.sm(K.cyl(0.02, 0.3, hz(16), 12), D("#E05A4A", "#7A2E26"), X(i), hz(base + 46), Z(2.2), null, "m"); });   // 부채 모양 의장
  // 창방 · 단청 · 현판
  B(i0 + 0.3, j1 - 0.55, i1 - i0 - 0.6, 0.3, 9, DAN, top, {r:0.02}); B(i0 + 0.3, j0 + 0.25, i1 - i0 - 0.6, 0.3, 9, DAN, top, {r:0.02});
  [i0 + 0.3, i1 - 0.6].forEach(i => B(i, j0 + 0.25, 0.3, j1 - j0 - 0.5, 9, DAN, top, {r:0.02}));
  wallArt(i0 + 0.3, i1 - 0.3, j1 - 0.25, top + 0.5, top + 8.5, (c, w, h, dark) => { c.fillStyle = dark ? "#22483F" : "#3E8E7A"; c.fillRect(0, 0, w, h);
    for(let x = h * 0.6, k = 0; x < w; x += h * 1.3, k++){ c.fillStyle = [dark ? "#7A2E26" : "#E05A4A", dark ? "#24506A" : "#4E8FD0", dark ? "#8A7430" : "#F2C94C"][k % 3]; c.beginPath(); c.arc(x, h / 2, h * 0.34, 0, 7); c.fill(); c.fillStyle = dark ? "#B8B4A8" : "#FFFFFF"; c.beginPath(); c.arc(x, h / 2, h * 0.13, 0, 7); c.fill(); }
    c.fillStyle = dark ? "#481C17" : "#B5483A"; c.fillRect(0, 0, w, 1.6); c.fillRect(0, h - 1.6, w, 1.6); });
  B(ci - 1.25, j1 - 0.27, 2.5, 0.1, 13, D("#2A2A28", "#18181A"), top + 9.5, {r:0.02}); B(ci - 1.3, j1 - 0.24, 2.6, 0.06, 1.2, GOLD, top + 9, {r:0.01}); B(ci - 1.3, j1 - 0.24, 2.6, 0.06, 1.2, GOLD, top + 22, {r:0.01});
  K.wtext("크레용궁", ci, j1 - 0.17, top + 16, "i", 7.5, D("#F2D58A", "#C9A85A"), null, 800, K.FONT);
  roof(i0 - 1.3, j0 - 0.9, i1 + 1.3, j1 + 1.25, top + 10, 46, {hip:0.3, lift:10, th:5});
  // 해태 한 쌍 · 향로
  [ci - 2.9, ci + 2.9].forEach((i, k) => { B(i - 0.32, 6.5, 0.64, 0.7, 9, STONE2, 0, {r:0.04}); const b = ball(i, 6.9, 15, 0.27, STONE, "m", 12); b.scale.set(1, 0.85, 1.2); ball(i, 7.08, 22, 0.2, STONE, "m", 12); ball(i, 7.0, 28, 0.05, STONE2, "m", 6);
    [-0.08, 0.08].forEach(d => ball(i + d, 7.26, 23, 0.025, INK, "s", 6)); B(i - 0.08, 7.24, 0.16, 0.04, 1.5, STONE2, 18.5, {r:0.01}); });
}

/* ---------- 서당 ---------- */
function buildSeodang(){
  const {i0, i1, j0, j1, fl, wall} = SD, top = fl + wall;
  B(i0 - 0.15, j0 - 0.1, i1 - i0 + 0.3, j1 - j0 + 0.25, 3, STONE2, 0, {r:0.03}); B(i0, j0, i1 - i0, j1 - j0, fl - 3, WOODL, 3, {r:0.02});
  B(i0, j0, i1 - i0, 0.18, wall, PLASTER, fl, {r:0.01}); [i0, i1 - 0.18].forEach(i => B(i, j0, 0.18, 3.3, wall, PLASTER, fl, {r:0.01}));
  [[i0, j0], [i1 - 0.18, j0], [i0, j1 - 0.18], [i1 - 0.18, j1 - 0.18], [i0, j0 + 3.2], [i1 - 0.18, j0 + 3.2], [(i0 + i1) / 2 - 0.09, j0]].forEach(([i, j]) => B(i, j, 0.18, 0.18, wall, WOOD, fl, {r:0.01}));
  B(i0, j1 - 0.18, i1 - i0, 0.18, 6, WOOD, top - 6, {r:0.01}); B(i0, j0, i1 - i0, 0.2, 5, WOOD, fl + 18, {r:0.01});
  [[i0 + 0.5, i0 + 2.4], [i1 - 2.4, i1 - 0.5]].forEach(([a, b]) => wallArt(a, b, j0 + 0.18, fl + 22, fl + 50, lattice));
  B((i0 + i1) / 2 - 0.95, j1 - 0.12, 1.9, 0.08, 11, D("#F4EEE2", "#6A665E"), top - 5, {r:0.02}); K.wtext("서 당", (i0 + i1) / 2, j1 - 0.03, top + 0.5, "i", 6.5, D("#2A2A28", "#1E1E1C"), null, 800, K.FONT);
  roof(i0 - 0.8, j0 - 0.7, i1 + 0.8, j1 + 0.95, top + 2, 30, {hip:0.3, lift:8});
  // 안: 훈장님 서안 · 학동 책상 · 책장 · 붓글씨 상
  B(4.0, 2.4, 1.2, 0.45, 9, WOODD, fl, {r:0.03}); B(4.25, 2.48, 0.5, 0.3, 1.2, HANJI, fl + 9, {r:0.01}); rod([4.85, 2.5, fl + 9.6], [5.15, 2.8, fl + 9.6], 0.012, D("#C9A26B", "#66503A"), "s", 4); disc(4.6, 1.85, 0.36, fl, 1.6, D("#8C5A9A", "#4A3252"), "m", 14);
  [[2.0, 3.3], [3.4, 3.4], [4.9, 3.3]].forEach(([i, j], k) => { B(i, j, 0.7, 0.32, 7, WOOD, fl, {r:0.03}); B(i + 0.15, j + 0.05, 0.4, 0.22, 0.8, HANJI, fl + 7, {r:0.01}); disc(i + 0.35, j + 0.62, 0.26, fl, 1.4, D(SILK[k], K.sh(SILK[k], -0.4)[0] || SILK[k]), "m", 12); });
  B(7.35, 0.95, 0.8, 0.4, 44, WOODD, fl, {r:0.02}); [0, 1, 2].forEach(r => { for(let k = 0; k < 5; k++) B(7.4 + k * 0.14, 1.3, 0.12, 0.06, 9, D(["#4E8FD0", "#E05A4A", "#F4F1EA", "#3F8F7A", "#F2C94C"][(k + r) % 5], "#44403A"), fl + 5 + r * 13, {r:0.005}); });
  B(6.6, 2.2, 1.1, 0.5, 9, WOOD, fl, {r:0.03}); B(6.72, 2.28, 0.62, 0.34, 0.8, HANJI, fl + 9, {r:0.005}); B(7.42, 2.3, 0.2, 0.26, 2, IRON, fl + 9, {r:0.02}); post(7.52, 2.62, 0.03, 6, WOODL, fl + 9, "m", 8); rod([7.0, 2.5, fl + 10], [7.3, 2.38, fl + 10], 0.012, IRON, "s", 4);
  K.wtext("天地", 7.03, 2.47, fl + 9.9, "f", 2.6, D("#2A2A28", "#1A1A18"), null, 800, K.FONT);
  // 댓돌 · 짚신
  B(3.6, 5.02, 2.2, 0.5, 4, STONE, 0, {r:0.04}); [[4.1, 5.12], [4.3, 5.14], [5.0, 5.1]].forEach(([i, j]) => B(i, j, 0.1, 0.24, 1.4, STRAW, 4, {r:0.03}));
}

/* ---------- 주막 ---------- */
function buildJumak(){
  const {i0, i1, j0, j1, wall} = JM;
  B(i0, j0, i1 - i0, j1 - j0, wall, MUD, 0, {r:0.03});
  [i0, 27.1, 29.0, i1 - 0.16].forEach(i => B(i, j1 - 0.04, 0.16, 0.08, wall, WOOD, 0, {r:0.01})); B(i0, j1 - 0.04, i1 - i0, 0.08, 4, WOOD, wall - 4, {r:0.01}); B(i0, j1 - 0.04, i1 - i0, 0.08, 3, STONE2, 0, {r:0.01});
  wallArt(27.3, 28.95, j1 + 0.02, 3, wall - 8, (c, w, h, dark) => { c.fillStyle = dark ? "#4A3424" : "#9A6B45"; c.fillRect(0, 0, w, h); c.strokeStyle = dark ? "#2A1C12" : "#6E4A30"; c.lineWidth = 2; for(let x = 0; x <= w; x += w / 5){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.fillStyle = "#2A2A28"; c.beginPath(); c.arc(w * 0.82, h * 0.52, 2.6, 0, 7); c.fill(); });
  wallArt(29.4, 31.0, j1 + 0.02, 22, wall - 10, lattice);
  roof(i0 - 0.75, j0 - 0.7, i1 + 0.75, j1 + 0.95, wall + 3, 30, {round:true, hip:0.52, lift:0, th:6, rib:0.9, c1:STRAW, c2:STRAW2, rc:STRAW2, ridgeH:5, bands:22});
  // 툇마루 · 곶감·옥수수 줄
  B(27.2, j1 + 0.04, 4.0, 0.7, 2.5, WOODL, 7, {r:0.02}); [27.3, 29.1, 31.0].forEach(i => B(i, j1 + 0.55, 0.14, 0.14, 7, WOOD, 0, {r:0.01}));
  [[29.6, "#F28A4A"], [29.95, "#F28A4A"], [30.4, "#F2C94C"], [30.75, "#F2C94C"]].forEach(([i, c]) => { for(let q = 0; q < 4; q++) ball(i, j1 + 0.12, 46 - q * 4.6, 0.055, D(c, K.sh(c, -0.4)[0] || c), "m", 6); });
  // 부뚜막 · 가마솥
  B(24.5, j1, 2.3, 1.0, 14, MUD, 0, {r:0.06}); B(24.8, j1 + 0.98, 0.5, 0.04, 7, D("#2A2A28", "#18181A"), 2, {r:0.01}); B(24.86, j1 + 1.0, 0.38, 0.03, 4, D("#F2903A", "#FFB060"), 2.5, {r:0.01, cls:"glow"});
  [[25.1, 0.38], [26.2, 0.3]].forEach(([i, r]) => { const o = ball(i, j1 + 0.5, 15, r, IRON, "s", 14); o.scale.y = 0.6; disc(i, j1 + 0.5, r * 0.92, 19, 2, WOODD, "m", 14); ball(i, j1 + 0.5, 22.5, 0.05, WOODD, "m", 6); });
  gl(25.1, j1 + 0.4, 32, 15, "#FFFFFF", tm => 0.16 + Math.sin(tm * 0.0016) * 0.06); gl(25.2, j1 + 0.45, 44, 11, "#FFFFFF", tm => 0.1 + Math.sin(tm * 0.0013 + 2) * 0.05); gl(24.9, j1 + 1.05, 6, 16, "#FF9A4A", (tm, dk) => (dk ? 0.6 : 0.2) + Math.sin(tm * 0.011) * 0.08);
  // 술 깃발 · 초롱
  post(24.0, 6.6, 0.04, 104, WOODD, 0, "m", 8); B(24.04, 6.58, 0.86, 0.03, 30, D("#FFF8E8", "#8A8474"), 72, {r:0}); K.wtext("酒", 24.47, 6.61, 87, "i", 12, D("#B5483A", "#7A2E26"), null, 800, K.FONT);
  post(26.9, j1 + 0.9, 0.008, 6, INK, 48, "s", 4); K.sm(K.sph(0.15, 12, 10), D("#E05A4A", "#FF8A6A"), X(26.9), hz(43), Z(j1 + 0.9), null, "glow").scale.y = 1.15; gl(26.9, j1 + 0.9, 43, 34, "#FF9A6A", (tm, dk) => dk ? 0.75 : 0);
  // 평상 · 소반
  [[27.4, 6.6], [30.1, 6.6], [27.4, 8.2], [30.1, 8.2]].forEach(([i, j]) => B(i, j, 0.14, 0.14, 9, WOOD, 0, {r:0.01})); B(27.3, 6.5, 3.05, 1.95, 2.5, WOODL, 9, {r:0.02});
  for(let k = 1; k < 7; k++) B(27.3 + k * 0.435, 6.5, 0.015, 1.95, 0.4, WOOD, 11.5, {r:0});
  disc(28.9, 7.15, 0.42, 16, 1.6, WOODD, "m", 16); [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]].forEach(([a, b]) => post(28.9 + a, 7.15 + b, 0.025, 4.5, WOODD, 11.5, "m", 6));
  [[28.75, 7.05, 0.11, "#F4F1EA"], [29.08, 7.2, 0.09, "#F4F1EA"], [28.85, 7.36, 0.07, "#B08D57"]].forEach(([i, j, r, c]) => { const o = ball(i, j, 18.6, r, D(c, K.sh(c, -0.45)[0] || c), "s", 10); o.scale.y = 0.55; });
  // 장독대
  B(30.75, 5.75, 1.45, 2.5, 3, STONE2, 0, {r:0.04});
  [[31.15, 6.2, 0.3], [31.75, 6.35, 0.24], [31.2, 6.95, 0.26], [31.8, 7.05, 0.2], [31.35, 7.7, 0.3], [31.9, 7.75, 0.17]].forEach(([i, j, r]) => { const o = ball(i, j, 3 + r * 34, r, JAR, "s", 12); o.scale.y = 1.12; disc(i, j, r * 0.72, 3 + r * 68, 1.6, D("#55382A", "#2A1C14"), "m", 12); ball(i, j, 5.5 + r * 68, 0.04, D("#55382A", "#2A1C14"), "m", 6); });
}

/* ---------- 저잣거리 ---------- */
function buildStreet(){
  // 방(榜)
  [8.55, 10.05].forEach(i => post(i, 7.2, 0.05, 52, WOODD, 0, "m", 8)); B(8.5, 7.16, 1.6, 0.08, 28, WOOD, 20, {r:0.01}); B(8.4, 7.08, 1.8, 0.24, 2.5, GIWA, 50, {r:0.05});
  wallArt(8.62, 9.98, 7.24, 22, 46, (c, w, h, dark) => { c.fillStyle = dark ? "#8A8474" : "#FFF8E8"; c.fillRect(0, 0, w, h); c.fillStyle = "#B5483A"; c.font = `800 ${h * 0.2}px ${K.FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("방 (榜)", w * 0.5, h * 0.14);
    const fx = w * 0.2, fy = h * 0.56, r = h * 0.17; c.fillStyle = "#3A261C"; [-1, 1].forEach(s => { c.beginPath(); c.arc(fx + s * r * 1.15, fy - r * 0.2, r * 0.42, 0, 7); c.fill(); }); c.beginPath(); c.arc(fx, fy - r * 0.2, r * 1.05, PI, 0); c.fill();
    c.fillStyle = "#F6D7C2"; c.beginPath(); c.arc(fx, fy, r, 0, 7); c.fill(); c.fillStyle = "#FF5FA8"; [-1, 1].forEach(s => { c.beginPath(); c.arc(fx + s * r * 1.05, fy - r * 0.62, r * 0.2, 0, 7); c.fill(); });
    c.fillStyle = "#2A2A28"; [-1, 1].forEach(s => { c.beginPath(); c.arc(fx + s * r * 0.36, fy - r * 0.05, r * 0.09, 0, 7); c.fill(); }); c.strokeStyle = "#2A2A28"; c.lineWidth = 1; c.beginPath(); c.arc(fx, fy + r * 0.25, r * 0.3, 0.2, PI - 0.2); c.stroke();
    c.fillStyle = "#2A2A28"; c.textAlign = "left"; c.font = `800 ${h * 0.115}px ${K.FONT}`; ["수상한 아이를 찾소", "분홍 댕기를 했고", "요술 거울을 들었음", "본 자는 포졸에게"].forEach((t, k) => c.fillText(t, w * 0.4, h * (0.36 + k * 0.155))); });
  // 해시계 (앙부일구)
  B(11.75, 7.15, 0.5, 0.5, 15, STONE, 0, {r:0.04}); { const o = ball(12.0, 7.4, 17, 0.3, BRONZE, "s", 14); o.scale.y = 0.5; } disc(12.0, 7.4, 0.24, 19, 0.8, D("#D9BE8A", "#6E5C3C"), "s", 14); rod([12.0, 7.4, 19.5], [12.08, 7.3, 25], 0.012, IRON, "s", 4);
  // 신문고 틀 (북은 움직이는 메시)
  [DRUM[0] - 0.62, DRUM[0] + 0.62].forEach(i => { post(i, DRUM[1], 0.06, 62, RED, 0, "m", 10); B(i - 0.14, DRUM[1] - 0.22, 0.28, 0.44, 3, REDD, 0, {r:0.02}); });
  B(DRUM[0] - 0.8, DRUM[1] - 0.07, 1.6, 0.14, 4.5, RED, 60, {r:0.02}); B(DRUM[0] - 0.9, DRUM[1] - 0.22, 1.8, 0.44, 2.5, GIWA, 64.5, {r:0.05});
  B(DRUM[0] - 0.5, DRUM[1] + 0.08, 1.0, 0.04, 8, D("#2A2A28", "#18181A"), 51, {r:0.01}); K.wtext("신문고", DRUM[0], DRUM[1] + 0.13, 55, "i", 4.6, D("#F2D58A", "#C9A85A"), null, 800, K.FONT);
  rod([DRUM[0] + 0.62, DRUM[1] + 0.1, 40], [DRUM[0] + 0.62, DRUM[1] + 0.1, 18], 0.02, WOODL, "m", 6); ball(DRUM[0] + 0.62, DRUM[1] + 0.1, 17, 0.05, D("#E05A4A", "#7A2E26"), "m", 6);
  // 엿장수
  [[5.95, 9.05], [7.05, 9.05], [5.95, 9.5], [7.05, 9.5]].forEach(([i, j]) => rod([i, j, 0], [i + (i < 6.5 ? 0.06 : -0.06), j, 15], 0.025, WOODD, "m", 6)); B(5.85, 8.95, 1.3, 0.65, 2.5, WOODL, 15, {r:0.02}); B(5.85, 8.95, 1.3, 0.04, 2, WOOD, 17.5, {r:0}); B(5.85, 9.56, 1.3, 0.04, 2, WOOD, 17.5, {r:0});
  for(let k = 0; k < 6; k++) B(5.95 + k * 0.13, 9.05, 0.1, 0.42, 1.8, D("#FBF3DC", "#8A8470"), 17.5, {r:0.03}); for(let k = 0; k < 3; k++) B(6.8, 9.05 + k * 0.16, 0.26, 0.12, 2.6, D("#F2B24A", "#7A5A26"), 17.5, {r:0.03});
  rod([6.5, 9.52, 18.6], [6.95, 9.35, 18.6], 0.014, IRON, "s", 4); rod([6.5, 9.36, 18.6], [6.95, 9.52, 18.6], 0.014, IRON, "s", 4);
  post(5.6, 9.3, 0.035, 66, WOODD, 0, "m", 8); K.sm(K.cyl(0.03, 0.95, hz(11), 16), STRAW, X(5.6), hz(66), Z(9.3), null, "m");
  // 떡메치기 떡판 · 인절미 상
  B(TTEOK[0] - 0.55, TTEOK[1] - 0.35, 1.1, 0.7, 8, WOODD, 0, {r:0.08}); { const o = ball(TTEOK[0], TTEOK[1], 9.5, 0.3, WHITE, "m", 12); o.scale.y = 0.42; }
  B(12.25, 9.15, 0.62, 0.52, 12, WOODL, 0, {r:0.03}); disc(12.56, 9.4, 0.22, 12, 1, D("#F4F1EA", "#7A766E"), "s", 14); [[12.48, 9.34], [12.62, 9.36], [12.55, 9.48]].forEach(([i, j]) => B(i - 0.05, j - 0.04, 0.1, 0.08, 1.8, D("#F3E2B0", "#7A6E4A"), 13, {r:0.02}));
  // 갓 가게
  B(20.7, 8.9, 1.8, 0.6, 15, WOOD, 0, {r:0.03}); B(20.65, 8.85, 1.9, 0.7, 1.6, WOODL, 15, {r:0.02}); [20.62, 22.58].forEach(i => post(i, 8.3, 0.045, 60, WOODD, 0, "m", 8)); [20.62, 22.58].forEach(i => post(i, 9.75, 0.04, 52, WOODD, 0, "m", 8));
  { const g = myGeo(new THREE.BufferGeometry()), a = [X(20.45), hz(62), Z(8.15)], b = [X(22.75), hz(62), Z(8.15)], c2 = [X(22.75), hz(52), Z(9.9)], d = [X(20.45), hz(52), Z(9.9)];
    g.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...d, ...c2, ...b, ...a, ...b, ...c2, ...d], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); g.computeVertexNormals(); K.sm(g, INDIGO, 0, 0, 0, null, "m"); }
  rod([20.62, 8.3, 56], [22.58, 8.3, 56], 0.02, WOODD, "m", 6); SILK.forEach((c, k) => B(20.78 + k * 0.29, 8.28, 0.24, 0.03, 30, D(c, K.sh(c, -0.42)[0] || c), 25, {r:0}));
  [[21.05, 9.2, 1], [21.6, 9.25, 0.85], [22.15, 9.18, 1]].forEach(([i, j, s]) => { disc(i, j, 0.24 * s, 16.6, 0.6, IRON, "s", 16); K.sm(K.cyl(0.09 * s, 0.11 * s, hz(6), 12), IRON, X(i), hz(20.2), Z(j), null, "s"); });
  K.wtext("갓 · 비단", 21.6, 9.52, 9, "i", 3.6, D("#FFF8E8", "#D8D0BC"), null, 800, K.FONT);
}

/* ---------- 한양 저잣거리 (2026-12-01 감독님 "조선도 저자거리도없고...음"): 큰길 양쪽에 가게 줄 · 대장간 · 줄타기 ---------- */
function stall(i0, i1, jc, sd, nm, cloth){   // sd = 1: 손님이 +j 쪽에 섬 (북쪽 줄) · −1: 손님이 −j 쪽 (남쪽 줄)
  const w = i1 - i0, jb = jc - sd * 0.75, jf = jc + sd * 0.75;
  [[i0 + 0.08, jb, 60], [i1 - 0.08, jb, 60], [i0 + 0.08, jf, 50], [i1 - 0.08, jf, 50]].forEach(([i, j, hgt]) => post(i, j, 0.04, hgt, WOODD, 0, "m", 6));
  TK.quad([i0 - 0.2, jb - sd * 0.15, 62], [i1 + 0.2, jb - sd * 0.15, 62], [i1 + 0.2, jf + sd * 0.3, 50], [i0 - 0.2, jf + sd * 0.3, 50], cloth || STRAW);
  B(i0 + 0.1, jc - 0.3, w - 0.2, 0.6, 14, WOOD, 0, {r:0.03}); B(i0 + 0.05, jc - 0.34, w - 0.1, 0.68, 1.6, WOODL, 14, {r:0.02});
  B(i0 + w / 2 - 0.6, jf + sd * 0.28 - 0.015, 1.2, 0.03, 8.5, HANJI, 41.5, {r:0}); K.wtext(nm, i0 + w / 2, jf + sd * 0.3, 45.8, sd > 0 ? "i" : "-i", 3.6, D("#2A2A28", "#1E1E1C"), null, 800, K.FONT);
}
function basket(i, j, z, r, colr, n = 5, br = 0.07){ K.sm(K.cyl(r, r * 0.8, hz(5), 12), STRAW2, X(i), hz(z + 2.5), Z(j), null, "m"); for(let k = 0; k < n; k++){ const a = k / n * PI * 2; ball(i + Math.cos(a) * r * 0.5, j + Math.sin(a) * r * 0.5, z + 6 + (k % 2), br, D(colr, K.sh(colr, -0.42)[0] || colr), "m", 8); } ball(i, j, z + 8, br, D(colr, K.sh(colr, -0.42)[0] || colr), "m", 8); }
function buildMarket(){
  // 저잣거리 문 (큰길 위에 걸린 천)
  [14.4, 17.6].forEach(i => post(i, 12.7, 0.06, 80, WOODD, 0, "m", 8)); B(14.4, 12.67, 3.2, 0.06, 15, D("#B5483A", "#5E2620"), 62, {r:0.01}); [61, 77].forEach(z => B(14.3, 12.66, 3.4, 0.08, 1.6, GOLD, z, {r:0.01}));
  K.wtext("한양 저잣거리", 16, 12.74, 69.5, "i", 6.4, D("#FFF8E8", "#E6DCC4"), null, 800, K.FONT); K.wtext("한양 저잣거리", 16, 12.66, 69.5, "-i", 6.4, D("#FFF8E8", "#E6DCC4"), null, 800, K.FONT);
  // 북쪽 줄: 과일전 · 유기전 · 어물전
  stall(1.0, 4.4, 9.0, 1, "과일전", D("#E8A04A", "#7A5626")); basket(1.7, 9.0, 15.6, 0.3, "#F28A4A", 6, 0.085); basket(2.7, 9.0, 15.6, 0.3, "#E8C36A", 6, 0.09); basket(3.7, 9.0, 15.6, 0.3, "#B5332A", 7, 0.05);
  for(let q = 0; q < 3; q++) for(let k = 0; k < 4; k++) ball(1.5 + q * 1.0, 8.32, 52 - k * 4.4, 0.055, D("#D9703A", "#6E3A1E"), "m", 6);   // 곶감 줄
  stall(17.9, 19.5, 9.0, 1, "유기전", D("#8C5A9A", "#4A3252")); [[18.25, 0.13], [18.7, 0.17], [19.15, 0.11]].forEach(([i, r]) => { const o = ball(i, 9.0, 15.6 + r * 16, r, D("#E8C36A", "#8A7430"), "s", 12); o.scale.y = 0.6; }); [18.4, 19.0].forEach(i => { disc(i, 9.2, 0.09, 15.6, 0.6, D("#E8C36A", "#8A7430"), "s", 12); rod([i - 0.05, 9.22, 16.6], [i + 0.09, 9.3, 16.6], 0.008, D("#E8C36A", "#8A7430"), "s", 4); });
  stall(23.2, 25.8, 9.0, 1, "어물전", INDIGO); B(23.4, 8.78, 2.2, 0.44, 1.2, D("#EAF4FA", "#5A6A78"), 15.6, {r:0.02}); for(let k = 0; k < 5; k++){ const o = ball(23.7 + k * 0.42, 9.0, 17.6, 0.15, k % 2 ? D("#8FA8C0", "#44586A") : D("#C9D6E2", "#5A6A78"), "s", 8); o.scale.set(1.4, 0.32, 0.5); o.rotation.y = 0.5; }
  for(let q = 0; q < 2; q++) for(let k = 0; k < 5; k++){ const o = ball(23.8 + q * 1.3, 8.32, 54 - k * 3.6, 0.07, D("#D9C48A", "#6A5E3E"), "m", 6); o.scale.set(0.6, 1.5, 0.4); }   // 굴비 두름
  // 남쪽 줄: 옹기전 · 닭전 · 약재상
  stall(5.0, 8.2, 13.3, -1, "옹기전", STRAW); [[5.5, 0.2], [6.2, 0.26], [7.0, 0.18], [7.7, 0.22]].forEach(([i, r]) => { const o = ball(i, 13.3, 15.6 + r * 32, r, JAR, "s", 12); o.scale.y = 1.12; disc(i, 13.3, r * 0.7, 15.6 + r * 66, 1.4, D("#55382A", "#2A1C14"), "m", 10); });
  [[4.5, 12.95, 0.3], [8.65, 13.9, 0.26], [4.6, 13.8, 0.22]].forEach(([i, j, r]) => { const o = ball(i, j, r * 34, r, JAR, "s", 12); o.scale.y = 1.12; disc(i, j, r * 0.7, r * 68, 1.4, D("#55382A", "#2A1C14"), "m", 10); });
  stall(9.4, 12.6, 13.3, -1, "닭전", STRAW); [[10.0, 0], [11.0, 1], [12.0, 2]].forEach(([i, k]) => { const g = K.sm(K.sph(0.3, 10, 8), D("#C9A26B", "#66503A"), X(i), hz(15.6), Z(13.3), null, "glass"); g.scale.y = 0.9; const h = ball(i, 13.3, 19, 0.13, k === 1 ? D("#C9713A", "#6A3A1E") : D("#FFFFFF", "#9A948C"), "m", 8); h.scale.set(1.2, 1, 0.9); ball(i + 0.12, 13.3, 23, 0.06, k === 1 ? D("#C9713A", "#6A3A1E") : D("#FFFFFF", "#9A948C"), "m", 6); ball(i + 0.13, 13.3, 26, 0.025, D("#E05A4A", "#7A2E26"), "m", 5); });
  stall(18.4, 21.6, 13.3, -1, "약방", D("#3F8F7A", "#22483F")); B(18.6, 13.75, 2.8, 0.24, 30, WOODD, 15.6, {r:0.01});
  TK.wallArt(18.7, 21.3, 13.75, 17, 44, (c, w, h, dark) => { c.fillStyle = dark ? "#3A281C" : "#7A5236"; c.fillRect(0, 0, w, h); c.strokeStyle = dark ? "#1E140E" : "#4A3020"; c.lineWidth = 1.2; for(let r = 0; r < 4; r++) for(let k = 0; k < 8; k++){ c.strokeRect(k * w / 8 + 1, r * h / 4 + 1, w / 8 - 2, h / 4 - 2); c.fillStyle = "#E8C36A"; c.beginPath(); c.arc(k * w / 8 + w / 16, r * h / 4 + h / 8, 1.3, 0, 7); c.fill(); } }, "-i");
  [[18.9, "#8CC478"], [19.5, "#C9A26B"], [20.6, "#8CC478"], [21.2, "#B5764A"]].forEach(([i, c]) => { const o = ball(i, 12.72, 44, 0.1, D(c, K.sh(c, -0.42)[0] || c), "m", 6); o.scale.y = 1.8; }); disc(19.2, 13.25, 0.16, 15.6, 3, D("#3A3D42", "#24262A"), "s", 12); rod([19.2, 13.25, 19], [19.35, 13.1, 26], 0.02, WOODL, "m", 5);
  // 대장간 (초가 지붕 아래 화덕 · 모루 · 물통)
  { const a = 26.4, b = 30.8; [[a, 12.9], [b, 12.9], [a, 15.1], [b, 15.1]].forEach(([i, j]) => post(i, j, 0.07, 54, WOODD, 0, "m", 8)); roof(a - 0.5, 12.5, b + 0.5, 15.5, 55, 22, {round:true, hip:0.5, lift:0, th:5, rib:0.8, c1:STRAW, c2:STRAW2, rc:STRAW2, ridgeH:4, bands:14});
    B(a + 2.9, 14.2, 1.3, 0.8, 18, STONE2, 0, {r:0.05}); B(a + 3.05, 14.15, 1.0, 0.06, 9, D("#2A2A28", "#18181A"), 5, {r:0.01}); B(a + 3.1, 14.13, 0.9, 0.04, 6.5, D("#F2903A", "#FFB060"), 6, {r:0.01, cls:"glow"}); B(a + 3.3, 14.5, 0.5, 0.4, 34, STONE2, 18, {r:0.04});
    gl(a + 3.55, 14.1, 10, 26, "#FF8A3A", (tm, dk) => (dk ? 0.75 : 0.3) + Math.sin(tm * 0.012) * 0.1);
    B(a + 1.2, 13.7, 0.3, 0.3, 9, WOODD, 0, {r:0.03}); B(a + 1.0, 13.62, 0.7, 0.44, 5, IRON, 9, {r:0.03, cls:"s"}); rod([a + 1.15, 13.9, 15], [a + 1.55, 13.6, 22], 0.02, WOODL, "m", 5); B(a + 1.5, 13.5, 0.16, 0.12, 4, IRON, 21, {r:0.01, cls:"s"});
    disc(a + 0.5, 14.6, 0.26, 0, 10, WOODL, "m", 12); disc(a + 0.5, 14.6, 0.22, 10, 0.4, D("#3A5E7A", "#1A2E40"), "s", 12);
    [[0.3, 30], [0.5, 36], [0.7, 32]].forEach(([d, z]) => rod([b - 0.1, 13.3 + d, 14], [b - 0.1, 13.3 + d, z + 14], 0.014, IRON, "s", 4)); B(a + 0.9, 12.86, 1.5, 0.03, 8.5, HANJI, 41.5, {r:0}); K.wtext("대장간", a + 1.65, 12.84, 45.8, "-i", 3.6, D("#2A2A28", "#1E1E1C"), null, 800, K.FONT); }
  // 줄타기: 장대 둘 사이 줄 (광대는 움직이는 메시)
  [[13.0, 13.9], [13.0, 19.3]].forEach(([i, j]) => { rod([i - 0.35, j, 0], [i, j, 58], 0.04, WOODD, "m", 6); rod([i + 0.35, j, 0], [i, j, 58], 0.04, WOODD, "m", 6); });
  rod([13.0, 13.9, 57], [13.0, 19.3, 57], 0.014, STRAW2, "m", 5); [[12.2, 15.6], [12.0, 17.4]].forEach(([i, j]) => disc(i, j, 0.3, 0, 1.6, STRAW, "m", 12));
}

/* ---------- 놀이마당 · 우물 · 연못 ---------- */
function buildYard(){
  // 투호 항아리 · 화살통 · 푯말
  K.sm(K.cyl(0.2, 0.27, hz(22), 14), BRONZE, X(POT[0]), hz(11), Z(POT[1]), null, "s"); K.sm(K.cyl(0.13, 0.19, hz(9), 14), BRONZE, X(POT[0]), hz(26.5), Z(POT[1]), null, "s"); disc(POT[0], POT[1], 0.16, 30.6, 1, D("#8A6E44", "#48381E"), "s", 14); disc(POT[0], POT[1], 0.1, 31, 0.8, D("#2A2A28", "#18181A"), "s", 12);
  [-0.2, 0.2].forEach(d => { const o = K.sm(new THREE.TorusGeometry(0.06, 0.016, 6, 12), BRONZE, X(POT[0] + d), hz(27), Z(POT[1]), null, "s"); o.rotation.y = PI / 2; });
  K.sm(K.cyl(0.14, 0.11, hz(16), 12), STRAW2, X(3.85), hz(8), Z(18.25), null, "m"); [[0, 0], [0.05, 0.03], [-0.04, 0.04]].forEach(([a, b], k) => { rod([3.85 + a, 18.25 + b, 6], [3.85 + a * 2.4, 18.25 + b * 2, 30], 0.012, WOODL, "m", 4); ball(3.85 + a * 2.4, 18.25 + b * 2, 30, 0.03, D(OBANG[k], OBANG[k]), "m", 6); });
  post(1.5, 16.4, 0.04, 34, WOODD, 0, "m", 8); B(1.05, 16.38, 0.9, 0.05, 11, WOODL, 26, {r:0.01}); K.wtext("투 호", 1.5, 16.44, 31.5, "i", 4.2, D("#2A2A28", "#1E1E1C"), null, 800, K.FONT);
  // 널: 받침 볏짚 (널판은 움직이는 메시)
  { const o = K.sm(K.cyl(0.15, 0.15, 0.62, 12), STRAW, X(NEOL.ci), 0.15, Z(NEOL.cj), null, "m"); o.rotation.x = PI / 2; [-0.2, 0.2].forEach(d => { const r = K.sm(K.cyl(0.155, 0.155, 0.04, 12), STRAW2, X(NEOL.ci), 0.15, Z(NEOL.cj + d), null, "m"); r.rotation.x = PI / 2; }); }
  // 제기 바구니
  K.sm(K.cyl(0.2, 0.15, hz(8), 12), STRAW2, X(9.9), hz(4), Z(14.9), null, "m"); OBANG.slice(0, 4).forEach((c, k) => { const a = k * 1.6; ball(9.9 + Math.cos(a) * 0.08, 14.9 + Math.sin(a) * 0.08, 10, 0.06, D(c, K.sh(c, -0.4)[0] || c), "m", 6); post(9.9 + Math.cos(a) * 0.08, 14.9 + Math.sin(a) * 0.08, 0.012, 5, WHITE, 10, "m", 4); });
  // 씨름판 새끼줄 (낮아서 안 막음)
  { const o = K.sm(new THREE.TorusGeometry(1.45, 0.03, 6, 40), STRAW2, X(4.2), 0.034, Z(21.2), null, "m"); o.rotation.x = PI / 2; }
  // 소
  { const i = 1.7, j = 13.0, c = D("#C98A52", "#5E3E24"); const b = ball(i, j, 19, 0.42, c, "m", 14); b.scale.set(1.5, 0.9, 0.85); ball(i + 0.74, j, 24, 0.24, c, "m", 12); ball(i + 0.93, j, 21.5, 0.13, D("#F0D0B0", "#6E5A48"), "m", 10);
    [[-0.4, -0.2], [-0.4, 0.2], [0.4, -0.2], [0.4, 0.2]].forEach(([a, d]) => post(i + a, j + d, 0.06, 11, c, 0, "m", 8)); [-0.14, 0.14].forEach(d => { ball(i + 0.72, j + d, 31, 0.045, D("#F4F1EA", "#8A847C"), "m", 6); ball(i + 0.9, j + d * 0.7, 25.5, 0.022, INK, "s", 6); });
    rod([i - 0.62, j, 22], [i - 0.8, j, 9], 0.02, c, "m", 5); post(i + 1.5, j + 0.5, 0.05, 20, WOODD, 0, "m", 8); rod([i + 0.85, j + 0.1, 20], [i + 1.5, j + 0.5, 17], 0.01, STRAW2, "m", 4);
    const y = K.sm(K.cyl(0.3, 0.2, hz(7), 12), STRAW2, X(i + 1.6), hz(3.5), Z(j - 0.3), null, "m"); ball(i + 1.6, j - 0.3, 8, 0.24, STRAW, "m", 10).scale.y = 0.5; }
  // 우물
  K.sm(K.cyl(0.62, 0.66, hz(15), 18), STONE, X(WELL[0]), hz(7.5), Z(WELL[1]), null, "m"); disc(WELL[0], WELL[1], 0.5, 15, 0.5, D("#3A5E7A", "#1A2E40"), "s", 18);
  for(let k = 0; k < 9; k++){ const a = k / 9 * PI * 2; const o = ball(WELL[0] + Math.cos(a) * 0.63, WELL[1] + Math.sin(a) * 0.63, 14.5, 0.13, k % 2 ? STONE : STONE2, "m", 8); o.scale.y = 0.6; }
  [-0.72, 0.72].forEach(d => post(WELL[0] + d, WELL[1], 0.05, 52, WOODD, 0, "m", 8)); rod([WELL[0] - 0.8, WELL[1], 50], [WELL[0] + 0.8, WELL[1], 50], 0.045, WOOD, "m", 8);
  post(WELL[0] + 0.1, WELL[1], 0.008, 20, STRAW2, 30, "m", 4); K.sm(K.cyl(0.13, 0.1, hz(9), 12), WOODL, X(WELL[0] + 0.1), hz(26), Z(WELL[1]), null, "m");
  // 연못: 돌 테두리 · 연잎 · 연꽃
  for(let k = 0; k < 22; k++){ const a = k / 22 * PI * 2 + rnd(k) * 0.12, r = 0.13 + rnd(k + 5) * 0.1; const o = ball(POND.ci + Math.cos(a) * (POND.rx + 0.08), POND.cj + Math.sin(a) * (POND.ry + 0.08), r * 14, r, k % 3 ? STONE : STONE2, "m", 8); o.scale.y = 0.6; }
  [[27.3, 19.0, 0.26], [27.9, 20.2, 0.2], [28.6, 19.6, 0.3], [29.3, 19.1, 0.22], [28.2, 18.6, 0.2], [29.4, 20.3, 0.18]].forEach(([i, j, r], k) => { disc(i, j, r, 0.6, 0.7, k % 2 ? LEAF : LEAF2, "m", 14); if(k % 2 === 0){ ball(i + 0.05, j, 4, 0.09, D("#F9B8D0", "#7A4E60"), "m", 8); ball(i + 0.05, j, 5.6, 0.04, D("#F6E39A", "#7A7040"), "m", 6); } });
  block(POND.ci - POND.rx * 0.92, POND.cj - POND.ry * 0.5, POND.ci + POND.rx * 0.92, POND.cj + POND.ry * 0.5, 0.5); block(POND.ci - POND.rx * 0.62, POND.cj - POND.ry * 0.88, POND.ci + POND.rx * 0.62, POND.cj + POND.ry * 0.88, 0.5);
  // 물레방아 받침 · 물길
  [WHEEL.j - 0.32, WHEEL.j + 0.32].forEach(j => { B(WHEEL.i - 0.09, j - 0.06, 0.18, 0.12, WHEEL.z + 3, WOODD, 0, {r:0.02}); B(WHEEL.i - 0.4, j - 0.07, 0.8, 0.14, 3, WOODD, 0, {r:0.02}); });
  B(WHEEL.i + 0.2, WHEEL.j - 0.14, 1.75, 0.28, 2, WOOD, WHEEL.z + 34, {r:0.01}); [-0.14, 0.11].forEach(d => B(WHEEL.i + 0.2, WHEEL.j + d, 1.75, 0.03, 4, WOOD, WHEEL.z + 36, {r:0})); B(WHEEL.i + 0.25, WHEEL.j - 0.1, 1.7, 0.2, 1, D("#9CCBE6", "#2E4C66"), WHEEL.z + 36, {r:0, cls:"glass"});
  [31.6, 32.05].forEach(i => post(i, WHEEL.j, 0.05, WHEEL.z + 34, WOODD, 0, "m", 8));
}

/* ---------- 당산나무 · 장승 · 솟대 · 홍살문 (시간의 문) ---------- */
function buildGate(){
  bigTree(12.9, 21.5);
  B(11.3, 20.0, 1.3, 0.55, 9, STONE, 0, {r:0.12});   // 너럭바위 (앉는 자리)
  // 돌탑 · 솟대
  [[19.7, 21.4, 0.34, 0], [19.72, 21.42, 0.27, 12], [19.68, 21.38, 0.2, 22], [19.7, 21.4, 0.14, 30], [19.7, 21.4, 0.09, 36]].forEach(([i, j, r, z], k) => { const o = ball(i, j, z + r * 12, r, k % 2 ? STONE2 : STONE, "m", 10); o.scale.y = 0.62; });
  [[18.9, 22.3, 104], [19.25, 22.55, 88]].forEach(([i, j, h]) => { post(i, j, 0.028, h, WOODD, 0, "m", 6); const b = ball(i, j, h + 2, 0.09, WOODL, "m", 8); b.scale.set(1.7, 0.7, 0.7); ball(i + 0.15, j, h + 5, 0.055, WOODL, "m", 6); rod([i + 0.19, j, h + 5], [i + 0.3, j, h + 4], 0.012, D("#E8A04A", "#7A5626"), "m", 4); });
  // 장승 한 쌍
  [[14.15, 22.35, "천하대장군", WOODL], [17.85, 22.35, "지하여장군", D("#B98F6E", "#5E4838")]].forEach(([i, j, t, col]) => { post(i, j, 0.17, 56, col, 0, "m", 12); K.sm(K.cyl(0.2, 0.19, hz(7), 12), WOODD, X(i), hz(59.5), Z(j), null, "m");
    wallArt(i - 0.15, i + 0.15, j + 0.165, 4, 54, (c, w, h, dark) => { c.clearRect(0, 0, w, h); c.fillStyle = dark ? "#E6DCC8" : "#FFFFFF"; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(w / 2 + s * w * 0.24, h * 0.1, w * 0.16, w * 0.2, 0, 0, 7); c.fill(); }); c.fillStyle = "#2A2A28"; [-1, 1].forEach(s => { c.beginPath(); c.arc(w / 2 + s * w * 0.24, h * 0.1, w * 0.07, 0, 7); c.fill(); });
      c.fillStyle = dark ? "#7A2E26" : "#C0483A"; c.beginPath(); c.roundRect(w * 0.14, h * 0.2, w * 0.72, h * 0.07, 2); c.fill(); c.fillStyle = "#FFFFFF"; for(let k = 0; k < 4; k++) c.fillRect(w * (0.2 + k * 0.16), h * 0.215, w * 0.1, h * 0.04);
      c.fillStyle = "#2A2A28"; c.font = `800 ${w * 0.62}px ${K.FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; [...t].forEach((ch, k) => c.fillText(ch, w / 2, h * (0.38 + k * 0.125))); }); });
  // 홍살문
  [14.9, 17.1].forEach(i => { post(i, 22.85, 0.09, 96, RED, 0, "m", 12); B(i - 0.16, 22.69, 0.32, 0.32, 5, STONE2, 0, {r:0.03}); });
  [76, 88].forEach(z => B(14.6, 22.8, 2.8, 0.1, 3.5, RED, z, {r:0.01}));
  for(let i = 15.15; i < 16.95; i += 0.22){ if(Math.abs(i - 16) < 0.2) continue; post(i, 22.85, 0.018, 24, RED, 76, "m", 5); }
  disc(16, 22.85, 0.01, 0, 0.1, RED, "m", 6); { const o = K.sm(K.cyl(0.2, 0.2, 0.05, 20), D("#E05A4A", "#7A2E26"), X(16), hz(94), Z(22.85), null, "m"); o.rotation.x = PI / 2; const p = K.sm(K.cyl(0.1, 0.1, 0.06, 14), D("#4E8FD0", "#2A4E78"), X(16.06), hz(91.5), Z(22.85), null, "m"); p.rotation.x = PI / 2; }
  post(18.05, 23.3, 0.04, 30, WOODD, 0, "m", 8); B(17.5, 23.28, 1.1, 0.05, 13, WOODL, 22, {r:0.01}); K.wtext("⏳ 2026년 가는 문", 18.05, 23.34, 28.5, "i", 2.5, D("#2A2A28", "#1E1E1C"), null, 800, K.FONT);
  [[15.3, 0], [16.7, 2], [16, 4]].forEach(([i, ph], k) => gl(i, 22.9, 26 + k * 12, 20, k % 2 ? "#FFB6E0" : "#9CC8FF", tm => 0.22 + Math.sin(tm * 0.003 + ph) * 0.12));
}

/* ---------- 움직이는 것 ---------- */
function buildDynamic(){
  const scene = K.R.scene;
  // 물레방아 바퀴 (i-높이 면, j 축으로 돎)
  { const M = Merge(), r = WHEEL.r; [-0.16, 0.16].forEach(z => M.add(new THREE.TorusGeometry(r, 0.045, 6, 28), WOOD, 0, 0, z));
    for(let k = 0; k < 8; k++){ const a = k / 8 * PI * 2; M.add(new THREE.BoxGeometry(r * 2, 0.06, 0.05), WOODD, 0, 0, 0, 0, 0, a / 2 + (k % 2 ? PI / 8 : 0)); M.add(new THREE.BoxGeometry(0.3, 0.04, 0.4), WOODL, Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, a + PI / 2 + 0.5); }
    M.add(new THREE.CylinderGeometry(0.08, 0.08, 0.76, 10), WOODD, 0, 0, 0, PI / 2, 0, 0);
    W.wheel = dynMesh(M.geo()); W.wheel.position.set(X(WHEEL.i), hz(WHEEL.z), Z(WHEEL.j)); }
  // 투호 화살 다섯
  W.arrows = []; for(let k = 0; k < 5; k++){ const M = Merge(); M.add(new THREE.CylinderGeometry(0.013, 0.013, 0.56, 6), WOODL, 0, 0, 0); M.add(new THREE.ConeGeometry(0.03, 0.08, 8), IRON, 0, 0.32, 0);
      [0, PI / 2].forEach(ry => M.add(new THREE.BoxGeometry(0.1, 0.13, 0.008), D(OBANG[k % 3], OBANG[k % 3]), 0, -0.2, 0, 0, ry, 0));
      const m = dynMesh(M.geo()); m.visible = false; W.arrows.push({m, on:false, t0:0, a:new THREE.Vector3(), b:new THREE.Vector3(), ok:false, rest:0}); }
  // 널판 + 쌀가마니
  { const M = Merge(), L = NEOL.half * 2; M.add(new THREE.BoxGeometry(L, 0.05, 0.44), WOODL, 0, 0, 0); [-1, 1].forEach(s => M.add(new THREE.BoxGeometry(0.06, 0.055, 0.46), WOOD, s * (NEOL.half - 0.2), 0, 0));
    M.add(new THREE.SphereGeometry(0.24, 12, 10), STRAW, NEOL.half - 0.35, 0.2, 0, 0, 0, 0, [1.15, 0.85, 0.9]); M.add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 10), STRAW2, NEOL.half - 0.35, 0.2, 0, 0, 0, PI / 2);
    W.neol = dynMesh(M.geo()); W.neol.position.set(X(NEOL.ci), 0.3 + 0.03, Z(NEOL.cj)); W.neol.rotation.z = -0.15; W.neolA = -0.15; }
  // 떡메 (손잡이 끝이 축, −j 쪽으로 머리)
  { const M = Merge(); M.add(new THREE.CylinderGeometry(0.022, 0.022, 0.8, 8), WOODL, 0, 0, -0.4, PI / 2, 0, 0); M.add(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 12), WOOD, 0, 0, -0.78);
    W.mallet = dynMesh(M.geo()); W.mallet.position.set(X(TTEOK[0]), hz(15), Z(TTEOK[1] + 0.8)); W.mallet.rotation.x = -0.02; W.malletT = 0; }
  // 신문고 북 (앞면이 +j)
  { const M = Merge(); M.add(new THREE.CylinderGeometry(0.44, 0.44, 0.34, 22), D("#B5483A", "#5E2620"), 0, 0, 0, PI / 2, 0, 0); [-0.172, 0.172].forEach(z => M.add(new THREE.CylinderGeometry(0.4, 0.4, 0.012, 22), D("#F6EBD2", "#8A8270"), 0, 0, z, PI / 2, 0, 0));
    [["#E05A4A", 0], ["#4E8FD0", 2.09], ["#F2C94C", 4.19]].forEach(([c, a]) => M.add(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 14), D(c, K.sh(c, -0.4)[0] || c), Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0.18, PI / 2, 0, 0));
    for(let k = 0; k < 12; k++){ const a = k / 12 * PI * 2; M.add(new THREE.SphereGeometry(0.025, 6, 5), GOLD, Math.cos(a) * 0.43, Math.sin(a) * 0.43, 0.15); }
    W.drum = dynMesh(M.geo()); W.drum.position.set(X(DRUM[0]), hz(36), Z(DRUM[1])); W.drumUntil = 0; }
  // 줄 타는 광대 (줄 위에서 통통 뛰며 왔다 갔다)
  { const M = Merge(), wh = D("#F7F1EC", "#8A847C"); M.add(new THREE.CylinderGeometry(0.1, 0.16, 0.5, 10), wh, 0, 0.42, 0); M.add(new THREE.SphereGeometry(0.13, 10, 8), D("#F0CDB2", "#7A6858"), 0, 0.8, 0); M.add(new THREE.ConeGeometry(0.16, 0.14, 10), D("#2A2A28", "#18181A"), 0, 0.95, 0);
    [-1, 1].forEach(sd => { M.add(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), wh, sd * 0.2, 0.56, 0, 0, 0, sd * 1.1); M.add(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 6), D("#3D5A8C", "#22324E"), sd * 0.06, 0.1, 0); });
    M.add(new THREE.CylinderGeometry(0.17, 0.02, 0.02, 12, 1, false, 0, PI), D("#E05A4A", "#7A2E26"), 0.36, 0.7, 0, PI / 2, 0, 0); M.add(new THREE.BoxGeometry(0.4, 0.06, 0.06), D("#E05A4A", "#7A2E26"), 0, 0.3, 0);
    W.rope = dynMesh(M.geo()); W.rope.position.set(X(13.0), hz(57), Z(16.6)); }
  // 시간의 문 고리 (빛나는 고리 둘)
  W.rings = [[0.78, "#9CC8FF"], [0.56, "#FFB6E0"]].map(([r, c], k) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 6, 40), new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:0.7, toneMapped:false, depthWrite:false}));
    m.position.set(X(16), hz(38), Z(22.9 + k * 0.02)); scene.add(m); return m; });
  // 빛 번짐
  const gc = document.createElement("canvas"); gc.width = gc.height = 64; { const x = gc.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  W.gtex = new THREE.CanvasTexture(gc);
  const gm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map:W.gtex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, toneMapped:false}), Math.max(1, W.glows.length));
  gm.frustumCulled = false; gm.renderOrder = 3; scene.add(gm); W.gm = gm;
}
const m4 = new THREE.Matrix4(), sc3 = new THREE.Vector3(), col = new THREE.Color(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), UP = new THREE.Vector3(0, 1, 0), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion();
function animate(tm, dt){
  if(!W || !W.gm) return; const dk = !!K.R.dark, cam = K.R.camera;
  if(W.wheel) W.wheel.rotation.z -= dt * 0.8;
  // 투호 화살: 포물선으로 날아가 꽂히거나 바닥에 떨어짐
  W.arrows.forEach(A => { if(!A.on) return; const u = Math.min(1, (tm - A.t0) / 760), m = A.m;
    if(u < 1){ const arc = Math.sin(u * PI) * 1.05; m.position.lerpVectors(A.a, A.b, u); m.position.y += arc; v3.subVectors(A.b, A.a); v3.y += Math.cos(u * PI) * 1.05 * PI; q4.setFromUnitVectors(UP, v3.normalize()); m.quaternion.copy(q4); }
    else if(!A.done){ A.done = true; m.position.copy(A.b); if(A.ok){ m.rotation.set(0.25 * Math.cos(A.rest), 0, PI + 0.25 * Math.sin(A.rest)); m.position.y += 0.12; } else { m.rotation.set(PI / 2, A.rest, 0); m.position.y = 0.03; } } });
  if(W.neol) W.neol.rotation.z += (W.neolA - W.neol.rotation.z) * Math.min(1, dt * 14);
  if(W.mallet){ const t = W.malletT, th = t > 0 ? (() => { const p = (t % 0.65) / 0.65; return p < 0.68 ? 0.15 + Math.sin(p / 0.68 * PI / 2) * 1.2 : 1.35 * (1 - (p - 0.68) / 0.32) ** 2 - 0.05; })() : -0.02;
    W.mallet.rotation.x += (th - W.mallet.rotation.x) * Math.min(1, dt * 26); }
  if(W.drum){ const on = tm < W.drumUntil, s = on ? 1 + Math.sin(tm * 0.045) * 0.045 : 1; W.drum.scale.set(s, s, 1); W.drum.rotation.z = on ? Math.sin(tm * 0.03) * 0.03 : 0; }
  if(W.rope){ const u = (Math.sin(tm * 0.0005) + 1) / 2, hop = Math.abs(Math.sin(tm * 0.006)); W.rope.position.z = Z(14.8 + u * 3.6); W.rope.position.y = hz(57) + hop * 0.16; W.rope.rotation.z = Math.sin(tm * 0.004) * 0.12; W.rope.rotation.y = Math.cos(tm * 0.0005) > 0 ? 0 : PI; }
  W.rings.forEach((m, k) => { m.rotation.z += dt * (k ? -1.6 : 1.1); m.material.opacity = 0.5 + Math.sin(tm * 0.003 + k * 2) * 0.25; const s = 1 + Math.sin(tm * 0.002 + k) * 0.06; m.scale.set(s, s, 1); });
  W.glows.forEach((g, k) => { let a = g.a(tm, dk); const dc = cam.position.distanceTo(g.p); a *= Math.min(1, Math.max(0, (dc - 2.0) / 3.0));
    if(!(a > 0.004)){ W.gm.setMatrixAt(k, ZERO); return; }
    col.copy(g.c); m4.compose(g.p, cam.quaternion, sc3.set(g.s, g.s, 1)); W.gm.setMatrixAt(k, m4); W.gm.setColorAt(k, col.multiplyScalar(Math.min(1, a))); });
  W.gm.instanceMatrix.needsUpdate = true; if(W.gm.instanceColor) W.gm.instanceColor.needsUpdate = true;
}

/* ---------- 유나 모드에 넘길 것 (h = 보는 쪽: 0 = +j, PI/2 = +i, PI = −j, −PI/2 = −i) ---------- */
export const JOSEON = {
  name:"조선 시대 한양",
  gate:GATE, spawnGate:SPAWN,
  seats:[
    {a:[16, 2.25], h:0, H:H(PAL.base + 16), k:"throne"},
    {a:[27.8, 8.2], b:[29.9, 8.2], h:0, H:H(11.5), k:"pyeong"},
    {a:[2.35, 4.0], h:PI, H:H(SD.fl + 1.4), k:"seodang"}, {a:[3.75, 4.1], h:PI, H:H(SD.fl + 1.4), k:"seodang"}, {a:[5.25, 4.0], h:PI, H:H(SD.fl + 1.4), k:"seodang"},
    {a:[11.6, 20.28], b:[12.3, 20.28], h:0, H:H(9), k:"rock"}],
  sitLines:{
    throne:["여봐라~ 게 아무도 없느냐! 👑", "짐은 떡볶이가 먹고 싶도다 🍢", "오늘부터 숙제는 없느니라 📜", "임금님 의자 생각보다 딱딱해… 😅"],
    pyeong:["국밥 한 그릇 뚝딱 🍲", "주모~ 여기 식혜 하나요! 🥤", "평상에 앉으니 바람이 솔솔 🍃"],
    seodang:["하늘 천 따 지 검을 현 누를 황~ 📜", "다리 저려… 양반다리 힘들다 😵", "훈장님 몰래 졸아야지 😪"],
    rock:["당산나무 그늘 시원하다 🌳", "집에 가면 조선 얘기 해 줘야지 😆", "여긴 와이파이가 안 잡혀… 📵"]},
  use:[
    {at:[26.4, 7.3], k:"jumak", h:-2.5, r:0.75},          // 주막 국밥
    {at:[4.7, 5.9], k:"seodang", h:PI, r:0.9},            // 서당 공부 (훈장님 문제)
    {at:[7.15, 3.15], k:"brush", h:PI, r:0.6},            // 붓글씨
    {at:[DRUM[0], DRUM[1] + 0.95], k:"drum", h:PI, r:0.7}, // 신문고
    {at:[6.5, 10.25], k:"yeot", h:PI, r:0.7},             // 엿장수
    {at:[TTEOK[0], TTEOK[1] + 1.0], k:"tteok", h:PI, r:0.7},   // 떡메치기
    {at:[21.6, 10.25], k:"hat", h:PI, r:0.7},             // 갓 써 보기
    {at:LINE, k:"tuho", h:PI, r:0.85},                    // 투호
    {at:[NEOL.ci - NEOL.half + 0.3, NEOL.cj], k:"neol", h:PI / 2, r:0.9},   // 널뛰기
    {at:[8.8, 15.4], k:"jegi", h:0, r:0.85},              // 제기차기
    {at:[WELL[0], WELL[1] + 1.0], k:"well", h:PI, r:0.7},   // 우물
    {at:[2.7, 10.1], k:"fruit", h:PI, r:0.7}, {at:[18.7, 10.1], k:"brass", h:PI, r:0.65}, {at:[24.5, 10.1], k:"fish", h:PI, r:0.7},   // 저잣거리 북쪽 줄
    {at:[6.6, 12.2], k:"pot", h:0, r:0.7}, {at:[11.0, 12.2], k:"hen", h:0, r:0.8}, {at:[20.0, 12.2], k:"herb", h:0, r:0.7}, {at:[28.3, 12.3], k:"smith", h:0, r:0.8}, {at:[11.6, 16.6], k:"rope", h:PI / 2, r:0.9}],
  npc:{jumo:[25.6, 6.5, 0.4], hunjang:[4.6, 1.85, 0], pojol:[22.7, 6.9, 0], yeot:[6.5, 8.5, 0], gat:[21.6, 8.52, 0], wang:[18.6, 3.2, -0.5], dol:[4.5, 17.5, -2.6], soon:[10.0, 18.2, -1.2], jfruit:[2.7, 8.42, 0], jfish:[24.5, 8.42, 0], jsmith:[28.2, 14.2, PI]},
  /* 투호: n번째 화살을 던짐 (ok면 항아리에 꽂힘) */
  tuho:{pot:POT, line:LINE,
    throw(n, ok){ if(!W || !W.arrows) return; const A = W.arrows[n % 5], r = rnd(n + (K.clock ? K.clock() : 0) * 0.001); A.on = true; A.done = false; A.ok = !!ok; A.t0 = K.clock(); A.rest = r * 6.28; A.m.visible = true; A.m.rotation.set(0, 0, 0);
      A.a.set(X(LINE[0] + 0.18), hz(24), Z(LINE[1] - 0.25));
      if(ok) A.b.set(X(POT[0] + (r - 0.5) * 0.06), hz(31), Z(POT[1] + (rnd(n + 3) - 0.5) * 0.06));
      else { const a = r * 6.28, d = 0.42 + rnd(n + 7) * 0.5; A.b.set(X(POT[0] + Math.cos(a) * d), 0.03, Z(POT[1] + Math.sin(a) * d * 0.8 + 0.1)); } },
    reset(){ if(W && W.arrows) W.arrows.forEach(A => { A.on = false; A.m.visible = false; }); }},
  /* 널: t초 (0이면 쉼). 유나 자리 = 왼쪽 끝 */
  neol:{T:1.25, end:[NEOL.ci - NEOL.half + 0.3, NEOL.cj], y:H(NEOL.zp + 2),
    set(t){ if(!W) return; W.neolA = t > 0 ? 0.17 * Math.cos(t / 1.25 * PI * 2) : -0.15; }},
  tteok:{ set(t){ if(W) W.malletT = t > 0 ? t : 0; } },
  drum:{ hit(ms){ if(W) W.drumUntil = K.clock() + (ms || 3000); } },
};

/* ---------- 구역 정의 ---------- */
const def = {
  id:"joseon",
  zones:{
    js_palace:{name:"크레용궁", color:"#B5483A", rect:[9.9, EXT[1], 22.1, 8.3], label:[16, 8.3, "bottom"]},
    js_seodang:{name:"서당", color:"#8B5A3C", rect:[EXT[0], EXT[1], 9.9, 8.3], label:[4.7, 8.3, "bottom"]},
    js_jumak:{name:"주막", color:"#E8A04A", rect:[22.1, EXT[1], EXT[2], 10.1], label:[27.8, 10.1, "bottom"]},
    js_yard:{name:"놀이마당", color:"#72C4AE", rect:[EXT[0], 12.5, 14.5, EXT[3]], label:[6, EXT[3], "bottom"]},
    js_pond:{name:"우물 · 연못", color:"#6E98CF", rect:[17.5, 12.5, EXT[2], EXT[3]], label:[26, EXT[3], "bottom"]}},
  outline:[[EXT[0], EXT[1]], [EXT[2], EXT[1]], [EXT[2], EXT[3]], [EXT[0], EXT[3]]],
  walk:[[EXT[0], EXT[1]], [EXT[2], EXT[1]], [EXT[2], 24.15], [EXT[0], 24.15]],
  ext:EXT,
  top:5.4,
  allPts:V => [V(EXT[0], 0, EXT[1]), V(EXT[2], 0, EXT[1]), V(EXT[2], 0, EXT[3]), V(EXT[0], 0, EXT[3]), V(9.3, 4.6, 0), V(22.7, 4.6, 0), V(16, 4.6, 6.2), V(0.2, 3.2, 0), V(32, 3.0, 0)],
  lamps:[[16, 3.6, 3.2], [4.7, 3.4, 2.4], [27.6, 6.4, 2.2], [16, 11.3, 2.6], [5.5, 17.5, 2.6], [26, 16.5, 2.6], [16, 21.5, 2.4]],
  glow:{color:0xFFC98A, at:[16, 10.5, 2.0]},
  eggs:[],
  people:[],
  paintFloor(c, dark, KIT){ if(!K && KIT) K = KIT; paint(c, dark); },
  build(KIT){
    K = KIT; LG.length = 0;
    W = {recolor:[], glows:[], extraBoxes:[]};
    def.eggs = [
      egg("js_bang", [9.3, 7.3, 40], ["📜", "😱"], ["어? 방에 붙은 그림… 나잖아?! 😱", "요술 거울이 핸드폰 말하는 건가 📱", "난 수상한 아이 아닌데! 😤"]),
      egg("js_sun", [12.0, 7.4, 24], ["☀️", "🕰️"], ["해시계다! 그림자로 시간을 봐 ☀️", "지금은… 미시? 그게 몇 시야 😵", "밤에는 시간을 어떻게 알지? 🌙"]),
      egg("js_haetae", [13.1, 6.95, 30], ["🦁", "🔥"], ["해태다! 불을 막아 주는 동물이래 🔥", "귀엽게 생겼는데 엄청 세대 🦁"]),
      egg("js_obong", [16, 1.2, 60], ["🌄", "👑"], ["일월오봉도! 해랑 달이랑 봉우리 다섯 개 🌄", "임금님 뒤에는 꼭 이 그림이 있대 👑"]),
      egg("js_jar", [31.4, 6.9, 30], ["🫙", "🌶️"], ["장독대! 된장 고추장이 익는 중 🫙", "뚜껑 열면 혼나겠지…? 🤭"]),
      egg("js_cow", [2.0, 13.0, 34], ["🐂", "🌾"], ["음메~ 🐂 농사 도와주는 소야", "여물 먹는 중이네 🌾", "소야 넌 이름이 뭐니?"]),
      egg("js_ssireum", [4.2, 21.2, 10], ["🤼", "🏆"], ["씨름판! 이기면 황소를 준대 🐂", "으랏차차! 🤼"]),
      egg("js_tree", [12.9, 21.5, 80], ["🌳", "🙏"], ["마을을 지켜 주는 당산나무 🌳", "오백 살도 넘었대! 😲", "오색 천이 바람에 살랑살랑"]),
      egg("js_sotdae", [18.9, 22.3, 104], ["🐦", "🎋"], ["솟대! 나무 새가 마을을 지켜 준대 🐦"]),
      egg("js_jangseung", [14.15, 22.35, 50], ["🗿", "😬"], ["천하대장군! 이빨 좀 봐 😬", "밤에 보면 무서울 것 같아…"]),
      egg("js_wheel", [WHEEL.i, WHEEL.j, 60], ["💧", "⚙️"], ["물레방아가 빙글빙글 💧", "물 힘으로 곡식을 찧는대 ⚙️"]),
      egg("js_lotus", [28.6, 19.6, 8], ["🪷", "🐟"], ["연꽃이 피었어 🪷", "잉어다! 주황색이 대장인가 봐 🐟"]),
      egg("js_gate", [16, 22.85, 92], ["⏳", "🌀"], ["홍살문이 시간의 문이 됐어 🌀", "이 문을 지나면 2026년! ⏳"]),
      egg("js_pot", [25.1, 5.0, 22], ["🍲", "♨️"], ["가마솥에서 국밥이 보글보글 ♨️", "냄새 진짜 좋다… 🤤"])];
    TK = kit(K, W, LG);
    def.eggs.push(egg("js_rope", [13.0, 16.6, 80], ["🎭", "👏"], ["줄타기 광대다! 떨어질 것 같은데 안 떨어져 😲", "부채 하나로 중심을 잡는대 🪭"]), egg("js_gulbi", [24.4, 8.3, 50], ["🐟", "🧵"], ["굴비를 줄줄이 엮어 놨어 🐟", "스무 마리가 한 두름이래!"]),
      egg("js_gate2", [16, 12.7, 70], ["🏮", "🧺"], ["한양 저잣거리! 없는 게 없대 🧺", "오늘이 장날인가 봐, 북적북적"]), egg("js_forge", [29.7, 14.3, 20], ["🔥", "⚒️"], ["대장간 화덕이 이글이글 🔥", "쇠를 달궈서 땅땅 두드려 호미를 만든대 ⚒️"]));
    buildWalls(); buildPalace(); buildSeodang(); buildJumak(); buildStreet(); buildMarket(); buildYard(); buildGate();
    LANT.forEach(([i, j]) => lantern(i, j));
    pine(9.4, 1.4, 1.15); pine(22.7, 1.3, 1.1); pine(0.6, 7.2, 1.0); pine(31.5, 10.4, 1.05); pine(0.5, 23.3, 0.95); pine(31.6, 23.2, 1.0);
    bamboo(31.7, 12.6, 6); bamboo(0.3, 9.4, 4);
    [[0.5, 6.2], [1.6, 7.9], [31.3, 11.9], [10.2, 22.9], [20.6, 23.4], [30.9, 14.6], [1.0, 22.6], [26.2, 21.6]].forEach(([i, j], k) => azalea(i, j, 0.8 + (k % 3) * 0.15));
    buildDynamic();
    const RR = KIT.R; if(document.fonts && !document.fonts.check(`40px ${K.FONT}`)) document.fonts.load(`40px ${K.FONT}`).then(() => { if(RR && RR.atlas) RR.atlas.paint(!!RR.dark); }).catch(() => {});
  },
  init(KIT){ LG.forEach(g => g.dispose()); LG.length = 0; },
  tick(KIT, now, t, dt){
    if(W.extraBoxes.length && KIT.R && KIT.R.boxes && !W.boxDone){ W.boxDone = true; KIT.R.boxes = Float32Array.from([...KIT.R.boxes, ...W.extraBoxes.flat()]); KIT.R.pg = null; }
    animate(KIT.clock ? KIT.clock() : now, Math.min(0.05, dt || 0.016)); },
  theme(KIT, dark){ if(!W) return; W.recolor.forEach(m => { const u = m.geometry.userData, a = m.geometry.attributes.color; if(u && u.L && a){ a.array.set(dark ? u.D : u.L); a.needsUpdate = true; } }); },
};
export default def;
