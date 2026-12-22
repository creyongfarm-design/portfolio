/* 일본 도쿄 골목 3D (2026-12-01 감독님 "미국/일본도 여기서 가지 뭐") — tower3d_floor.js 층 정의, 유나 모드로만 감
   지도에서 "일본 도쿄"를 누르면 비행기로 날아와 아래 가운데 공항버스 정류장 앞에 섬. 정류장 (16, 21.9)에 닿으면 한국 타워 앞.
   칸 i 0~32 · j 0~22. 먼 쪽(−j)에 가게 네 채, 그 뒤로 고가 철길(신칸센)과 후지산 · 도쿄 타워.
   - 가게: 라멘집 (카운터 의자) · 회전초밥 (접시가 돎) · 편의점 + 자판기 · 가챠 가게 (마네키네코)
   - 길 건너 아래: 타코야키 포장마차 · 벚꽃 벤치 · 금붕어 건지기 · 우체통 · 공항버스 정류장
   움직이는 것: 신칸센 · 초밥 접시 · 금붕어 (JAPAN.kingyo.throw) */
import { kit, paintKit, PI, rnd, D, H, THREE } from "./floor3d_kit.js";

const EXT = [-0.5, -0.5, 46.5, 22.5];   // 2026-12-01 감독님 "일본도 별 특징이 없노" → 오른쪽에 성 · 닌자 마당 · 족욕탕 · 대나무 숲
const GATE = [16, 21.9], SPAWN = [16, 17.4, PI];
const TUB = [22.4, 16.6], LINE = [22.4, 18.1], BOWL = [23.3, 17.7];
const SUSHI = {i0:10.2, i1:16.8, j:5.6}, SKIND = ["salmon", "egg", "tuna", "shrimp", "wasabi", "salmon", "squid"], SSEAT = [10.9, 12.7, 14.5, 16.1];
const TGT = [34.9, 18.2], NLINE = [38.7, 18.2], BATH = {i0:41.0, i1:45.4, j0:16.0, j1:19.4}, TALKJ = [30.6, 19.6];
const SAKURA = [[1.6, 8.3, 1.1], [8.9, 8.2, 0.95], [18.3, 8.2, 1.0], [30.6, 8.4, 1.1], [11.5, 16.4, 1.15], [28.6, 17.2, 1.0], [2.0, 19.6, 0.95]];
const LAMPS = [[5.6, 9.0], [14.2, 9.0], [22.6, 9.0], [29.2, 9.0], [8.2, 15.2], [19.0, 15.2], [26.0, 15.2]];

let K = null, W = null, T = null;
const LG = [];
const WOODD = D("#5E4634", "#2E221A"), WOOD = D("#A9825A", "#55402C"), CREAM = D("#F6EFE0", "#5A554C"), RED = D("#D9463A", "#6E2620"), NAVY = D("#2F4A6E", "#1C2C44"), WHITE = D("#FFFFFF", "#8A847C"),
  ROOF = D("#4A4F58", "#22262C"), STEEL = D("#C9CDD2", "#5A5E62"), DARK = D("#3A3D42", "#24262A"), GLASS = D("#CFEAF5", "#2A4050"), PINK = D("#F9C3D6", "#6A4656"), PINK2 = D("#F4A7C0", "#5E3A4A"), BARK = D("#6E4A3A", "#3A2820"), INK = "#2A2A28";

function paint(c, dark){
  const p = paintKit(c, dark, K), v = p.v;
  p.rect(EXT[0], EXT[1], EXT[2], EXT[3], v("#E4DFD6", "#44413C"));
  for(let i = 0; i < 47; i += 0.8) p.line(i, 4.6, i, 10.4, v("rgba(120,110,95,.12)", "rgba(0,0,0,.2)"), 0.015); for(let j = 4.6; j < 10.4; j += 0.8) p.line(EXT[0], j, EXT[2], j, v("rgba(120,110,95,.12)", "rgba(0,0,0,.2)"), 0.015);
  p.rect(EXT[0], 10.4, EXT[2], 14.2, v("#7E8288", "#34373C")); p.rect(EXT[0], 10.4, EXT[2], 10.52, v("#FFFFFF", "#9A9A9A")); p.rect(EXT[0], 14.08, EXT[2], 14.2, v("#FFFFFF", "#9A9A9A"));
  for(let i = 0; i < 47; i += 2.4) if(i + 1.2 < 14.4 || i > 17.9) p.rect(i, 12.24, i + 1.2, 12.36, v("#FFFFFF", "#9A9A9A"));   // 중앙선 (횡단보도에선 끊김)
  for(let k = 0; k < 7; k++) p.rect(14.2, 10.64 + k * 0.51, 17.9, 10.9 + k * 0.51, v("#FFFFFF", "#A8A8A8"));   // 횡단보도: 흰 줄은 차 다니는 방향(i)과 나란히, 건너는 방향(j)으로 띄엄띄엄 (2026-12-03 감독님 "미국 횡단보도도 돌아가있네" → 일본도 같이)
  p.text("止まれ", 9.2, 12.9, 13, v("rgba(255,255,255,.75)", "rgba(220,220,220,.4)")); p.ell(24.6, 12.3, 0.42, 0.42, v("#6A6E74", "#2A2C30")); p.ell(24.6, 12.3, 0.3, 0.3, v("#787C82", "#32353A"));
  p.rr(EXT[0], 14.2, EXT[2], 22.6, 0, v("#EDE6D8", "#4A463F")); p.rr(18.6, 15.2, 26.2, 19.4, 0.5, v("#F6DCC8", "#4E4038")); p.rr(0.4, 17.6, 9.6, 22.2, 0.6, v("#DCEBCB", "#33412E")); p.rr(26.6, 15.6, 32.2, 22.2, 0.6, v("#DCEBCB", "#33412E"));
  p.rr(33.2, 6.5, 46.0, 7.5, 0.3, v("#9CCBE6", "#2E4C66")); p.rr(33.4, 14.8, 40.0, 21.8, 0.4, v("#E6D6B4", "#4A4234")); c.strokeStyle = v("#FFFFFF", "rgba(230,230,230,.5)"); c.lineWidth = 0.07; c.beginPath(); c.moveTo(NLINE[0] + 0.4, NLINE[1] - 0.8); c.lineTo(NLINE[0] + 0.4, NLINE[1] + 0.8); c.stroke();
  p.rr(40.4, 15.2, 46.0, 20.4, 0.5, v("#D8D2C6", "#48443E")); for(let k = 0; k < 14; k++) p.ell(45.4 + (rnd(k) - 0.5) * 1.2, 8 + k * 0.5, 0.2, 0.1, v("rgba(90,140,80,.3)", "rgba(80,120,80,.25)"));
  p.rr(14.6, 20.4, 17.4, 22.4, 0.2, v("#FFE08A", "#7A6A30")); p.text("공항버스 ✈️", 16, 21.4, 5.2, v("#3A3632", "#F2E6C8"));
  SAKURA.forEach(([i, j, s], q) => { p.ell(i, j + 0.2, 1.2 * s, 0.85 * s, v("rgba(110,90,80,.12)", "rgba(0,0,0,.25)")); for(let k = 0; k < 26; k++){ const a = rnd(q * 40 + k) * 6.28, r = 0.3 + rnd(q * 40 + k + 7) * 1.7 * s; p.ell(i + Math.cos(a) * r, j + Math.sin(a) * r * 0.8, 0.055, 0.035, v("rgba(244,150,185,.75)", "rgba(244,150,185,.35)")); } });
  if(dark){ LAMPS.forEach(([i, j]) => p.glow(i, j, 2.2, "rgba(255,210,150,.2)")); p.glow(4.4, 5.4, 3, "rgba(255,120,90,.2)"); p.glow(22, 5.4, 3.4, "rgba(220,240,255,.2)"); p.glow(5.2, 16.6, 2.4, "rgba(255,150,100,.22)"); }
}

/* 가게 한 채: 상자 몸통 + 기와 지붕 (앞으로 기운 판) + 간판. 앞면 j1 */
function shop(i0, i1, j0, j1, hgt, wall, o = {}){
  const {B, quad, text} = T;
  B(i0, j0, i1 - i0, j1 - j0, hgt, wall, 0, {r:0.03});
  quad([i0 - 0.3, j0 - 0.2, hgt + 16], [i1 + 0.3, j0 - 0.2, hgt + 16], [i1 + 0.3, j1 + 0.75, hgt + 1], [i0 - 0.3, j1 + 0.75, hgt + 1], o.roof || ROOF);
  B(i0 - 0.3, j1 + 0.7, i1 - i0 + 0.6, 0.1, 2.5, o.roof2 || D("#3A3E46", "#1A1D22"), hgt - 0.5, {r:0.02});
  if(o.sign){ B((i0 + i1) / 2 - o.sw / 2, j1 + 0.02, o.sw, 0.08, 13, o.sc || WOODD, hgt - 17, {r:0.02}); text(o.sign, (i0 + i1) / 2, j1 + 0.11, hgt - 10.5, "i", o.ss || 6, o.st || D("#FFFFFF", "#F2E6D8")); }
}
function chochin(i, j, z, s = 1, txt = null){ const {post, ball, gl, text} = T; post(i, j, 0.008, 8, INK, z + 12 * s, "s", 4);
  const o = K.sm(K.sph(0.2 * s, 12, 10), D("#E05A4A", "#FF8A6A"), T.X(i), T.hz(z), T.Z(j), null, "glow"); o.scale.y = 1.25; [1, -1].forEach(d => T.disc(i, j, 0.1 * s, z + d * 9.5 * s - 0.6, 1.2, INK, "s", 10));
  gl(i, j, z, 30 * s, "#FF9A6A", (tm, dk) => dk ? 0.75 : 0.06); if(txt) text(txt, i, j + 0.2 * s, z, "i", 4.2 * s, D("#FFFFFF", "#FFF2E6")); }
function sakura(i, j, s = 1){ const {rod, ball} = T;
  rod([i, j, 0], [i + 0.1 * s, j, 30 * s], 0.1 * s, BARK, "m", 8); rod([i + 0.1 * s, j, 28 * s], [i - 0.45 * s, j + 0.1, 52 * s], 0.06 * s, BARK, "m", 6); rod([i + 0.1 * s, j, 28 * s], [i + 0.6 * s, j - 0.1, 54 * s], 0.06 * s, BARK, "m", 6);
  [[0, 0, 74, 0.72], [-0.7, 0.12, 62, 0.56], [0.78, -0.08, 64, 0.58], [0.1, 0.5, 60, 0.5], [-0.1, -0.5, 66, 0.52], [-0.35, 0.15, 84, 0.46], [0.42, 0.05, 82, 0.44]].forEach(([di, dj, z, r], k) => ball(i + di * s, j + dj * s, z * s, r * s, k % 2 ? PINK2 : PINK, "m", 12)); }
function vending(i, j, c, lb){ const {B, C, ball, text, gl} = T; B(i, j, 0.9, 0.6, 58, C(c), 0, {r:0.04}); B(i + 0.07, j + 0.58, 0.76, 0.03, 26, D("#EAF4FA", "#B9D6E6"), 26, {r:0, cls:"glow"});
  for(let r = 0; r < 3; r++) for(let k = 0; k < 4; k++) T.post(i + 0.17 + k * 0.19, j + 0.56, 0.04, 5.5, C(["#E05A4A", "#F2C94C", "#62BCA8", "#4E8FD0", "#F28A4A"][(r * 2 + k) % 5]), 28.5 + r * 8, "m", 8);
  B(i + 0.2, j + 0.58, 0.5, 0.04, 5, DARK, 8, {r:0.01}); text(lb, i + 0.45, j + 0.63, 54.5, "i", 2.4, D("#FFFFFF", "#F2F2F2")); gl(i + 0.45, j + 0.7, 38, 26, "#DFF2FF", (tm, dk) => dk ? 0.5 : 0); }

function buildShops(){
  const {B, C, ball, disc, post, text, wallArt, quad, gl, stool, rod} = T;
  // 1) 라멘집
  shop(0.8, 8.0, 0.4, 3.5, 58, WOODD, {});   // 앞은 열린 주방 (요리사가 서는 자리) + 차양
  quad([0.6, 3.5, 60], [8.2, 3.5, 60], [8.2, 5.35, 48], [0.6, 5.35, 48], D("#3A3E46", "#1A1D22")); [0.9, 7.9].forEach(i => post(i, 5.25, 0.04, 48, WOODD, 0, "m", 6)); rod([1.6, 4.46, 48.5], [7.3, 4.46, 48.5], 0.02, WOODD, "m", 6);
  B(2.4, 5.3, 4.0, 0.07, 12, D("#F6EFE0", "#6A655A"), 48, {r:0.02}); text("らーめん 라멘", 4.4, 5.38, 54, "i", 5.2, D("#2A2A28", "#1C1C1A"));
  B(1.6, 4.4, 5.6, 0.7, 17, WOOD, 0, {r:0.03}); B(1.5, 4.36, 5.8, 0.82, 1.6, D("#C99B6B", "#66503A"), 17, {r:0.02}); B(1.2, 3.52, 6.4, 0.3, 15, D("#8A8F96", "#44484C"), 0, {r:0.03}); [2.2, 5.6].forEach(i => { T.disc(i, 3.68, 0.2, 15, 7, DARK, "s", 12); gl(i, 3.68, 30, 12, "#FFFFFF", tm => 0.14 + Math.sin(tm * 0.0015 + i) * 0.05); });
  for(let k = 0; k < 5; k++){ B(1.75 + k * 1.1, 4.46, 1.0, 0.03, 12, k % 2 ? D("#F6EFE0", "#8A8474") : RED, 36, {r:0}); }
  text("ら", 2.25, 4.5, 42, "i", 6, D("#FFFFFF", "#F2E6E0")); text("め", 4.45, 4.5, 42, "i", 6, D("#FFFFFF", "#F2E6E0")); text("ん", 6.65, 4.5, 42, "i", 6, D("#FFFFFF", "#F2E6E0"));
  [[2.5, "#F6EFE0"], [4.4, "#F6EFE0"], [6.3, "#F6EFE0"]].forEach(([i]) => { disc(i, 4.75, 0.2, 18.6, 3, D("#2F4A6E", "#1C2C44"), "s", 14); disc(i, 4.75, 0.17, 21.6, 0.5, D("#E8C58A", "#7A6844"), "m", 12); ball(i + 0.05, 4.72, 22.6, 0.05, D("#F4A7B9", "#7A5866"), "m", 6); });
  [2.5, 4.4, 6.3].forEach(i => stool(i, 5.6, "#D9463A", 12)); chochin(0.9, 4.75, 44, 1.1, "麺"); gl(4.4, 4.9, 30, 40, "#FFC98A", (tm, dk) => dk ? 0.4 : 0);
  // 2) 회전초밥
  shop(9.4, 17.6, 0.4, 4.4, 58, CREAM, {sign:"회전초밥 すし", sw:4.2, ss:5.6, sc:NAVY, roof:D("#3F6A8C", "#1E3448")});
  B(SUSHI.i0, SUSHI.j - 0.5, SUSHI.i1 - SUSHI.i0, 1.0, 17, D("#F4E6CE", "#5E5648"), 0, {r:0.04}); B(SUSHI.i0 + 0.1, SUSHI.j - 0.32, SUSHI.i1 - SUSHI.i0 - 0.2, 0.64, 1, DARK, 17, {r:0.02});
  wallArt(9.8, 17.2, 4.42, 20, 44, (c, w, h, dark) => { c.fillStyle = dark ? "#2A2620" : "#3A332A"; c.fillRect(0, 0, w, h); c.fillStyle = "#F6EFE0"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${h * 0.26}px ${K.FONT}`; ["🍣 연어", "🍤 새우", "🥚 달걀", "🐟 참치", "🥒 오이"].forEach((t, k) => c.fillText(t, w * (0.1 + k * 0.2), h * 0.5)); });
  [10.9, 12.7, 14.5, 16.1].forEach(i => stool(i, SUSHI.j + 1.0, "#2F4A6E", 12));
  // 3) 편의점 + 자판기
  shop(18.8, 25.6, 0.4, 4.4, 54, WHITE, {sign:"코코 편의점 24", sw:5.2, ss:5, sc:D("#3F9E7A", "#245E48"), st:D("#FFFFFF", "#F2F2F2"), roof:D("#E8EEF0", "#3A4044"), roof2:D("#4E8FD0", "#2A4E78")});
  B(18.8, 4.42, 6.8, 0.04, 3.5, D("#F28A4A", "#8A4E2A"), 34, {r:0}); B(18.8, 4.42, 6.8, 0.04, 3.5, D("#4E8FD0", "#2A4E78"), 30, {r:0});
  wallArt(19.1, 23.0, 4.42, 4, 29, (c, w, h, dark) => { c.fillStyle = dark ? "#DDEAF0" : "#EAF6FB"; c.fillRect(0, 0, w, h); const pal = ["#E05A4A", "#F2C94C", "#62BCA8", "#4E8FD0", "#F28A4A", "#F4A7B9", "#9B6ADE"];
    for(let r = 0; r < 3; r++){ c.fillStyle = "#C9CDD2"; c.fillRect(0, h * (0.3 + r * 0.3), w, 1.5); for(let x = 3, k = r * 5; x < w - 6; x += 7, k++){ c.fillStyle = pal[(k * 3 + r) % 7]; c.fillRect(x, h * (0.3 + r * 0.3) - 9 - (k % 3) * 2, 5.5, 9 + (k % 3) * 2); } }
    c.strokeStyle = "#8A9AA6"; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke(); });
  B(23.3, 4.42, 1.5, 0.05, 44, GLASS, 0, {r:0, cls:"glass"}); gl(22, 4.9, 26, 60, "#EAF6FF", (tm, dk) => dk ? 0.55 : 0);
  vending(25.9, 3.7, "#E05A4A", "음료"); vending(26.95, 3.7, "#4E8FD0", "차 · 물");
  // 4) 가챠 가게
  shop(28.2, 32.2, 0.4, 4.4, 52, D("#FBE3EC", "#4E3A44"), {sign:"가챠 ガチャ", sw:2.8, ss:5, sc:D("#E8607F", "#7A3044"), roof:D("#E8607F", "#5E2A3A")});
  for(let r = 0; r < 2; r++) for(let k = 0; k < 4; k++){ const i = 28.45 + k * 0.92, z = r * 22; B(i, 4.45, 0.78, 0.5, 9, C(["#F2C94C", "#62BCA8", "#4E8FD0", "#F28A4A"][(k + r) % 4]), z, {r:0.04}); B(i + 0.04, 4.47, 0.7, 0.46, 12, D("#EAF6FB", "#6A7A86"), z + 9, {r:0.05, cls:"glass"});
      for(let q = 0; q < 5; q++) ball(i + 0.15 + (q % 3) * 0.24, 4.62 + (q % 2) * 0.16, z + 12 + (q % 2) * 3.4, 0.085, C(["#F4A7B9", "#F6E39A", "#A8DCC8", "#A9CBEA", "#C8B4D0"][(q + k) % 5]), "m", 8); disc(i + 0.39, 4.97, 0.06, z + 3.5, 0.6, WHITE, "s", 8).rotation.x = PI / 2; }
  // 마네키네코
  { const i = 27.6, j = 5.6, c = D("#FFFFFF", "#9A948C"); B(i - 0.3, j - 0.3, 0.6, 0.6, 5, RED, 0, {r:0.05}); const b = ball(i, j, 15, 0.28, c, "m", 12); b.scale.y = 1.15; ball(i, j + 0.03, 31, 0.24, c, "m", 12); [-0.16, 0.16].forEach(d => { const e = ball(i + d, j, 39, 0.08, c, "m", 6); e.scale.y = 1.3; ball(i + d * 0.55, j + 0.21, 32, 0.03, INK, "s", 6); });
    ball(i, j + 0.24, 29.5, 0.03, D("#F4A7B9", "#7A5866"), "m", 6); rod([i + 0.24, j + 0.05, 20], [i + 0.3, j + 0.12, 38], 0.07, c, "m", 6); B(i - 0.2, j + 0.14, 0.4, 0.14, 3, RED, 22, {r:0.05}); ball(i, j + 0.27, 21, 0.055, D("#F2C94C", "#8A7430"), "s", 8); }
}
function buildStreet(){
  const {B, C, ball, disc, post, text, rod, quad, gl, lamp, stool, wallArt} = T;
  // 고가 철길 (신칸센은 움직이는 메시) · 후지산 · 도쿄 타워
  B(EXT[0] - 6, -1.6, 60, 0.9, 5, D("#B9BEC4", "#44484C"), 96, {r:0.02}); for(let i = -4; i < 53; i += 5) B(i, -1.4, 0.5, 0.5, 96, D("#C9CDD2", "#4A4E52"), 0, {r:0.05}); B(EXT[0] - 6, -0.76, 60, 0.06, 10, D("#DDE2E6", "#565A5E"), 101, {r:0});
  { const g = T.myGeo(new THREE.ConeGeometry(10, 9, 28, 1, true)); K.sm(g, D("#8FA6C8", "#2A364A"), T.X(13), 3.2, T.Z(-17), null, "m"); const g2 = T.myGeo(new THREE.ConeGeometry(3.6, 3.25, 28, 1, true)); K.sm(g2, D("#FFFFFF", "#8A90A0"), T.X(13), 6.12, T.Z(-17), null, "m"); }
  { const i = 29.5, j = -6, hgt = 330, c = D("#E8503A", "#7A2A1E"); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => rod([i + a * 1.5, j + b * 1.5, 0], [i + a * 0.12, j + b * 0.12, hgt], 0.09, c, "m", 6)); [[110, 1.15], [190, 0.72]].forEach(([z, w]) => B(i - w, j - w, w * 2, w * 2, 9, D("#FFFFFF", "#8A8A8A"), z, {r:0.03})); post(i, j, 0.05, 50, c, hgt, "m", 6); gl(i, j, 195, 60, "#FFB070", (tm, dk) => dk ? 0.6 : 0); }
  // 전봇대와 전깃줄
  [[0.6, 9.6], [12.0, 9.6], [24.4, 9.6]].forEach(([i, j]) => { post(i, j, 0.06, 118, D("#8A8478", "#44403A"), 0, "m", 8); B(i - 0.5, j - 0.04, 1.0, 0.08, 2.5, D("#6A655C", "#34312C"), 106, {r:0}); B(i - 0.12, j + 0.06, 0.24, 0.2, 10, D("#9A9488", "#4A463F"), 84, {r:0.04}); });
  [[0.6, 12.0], [12.0, 24.4]].forEach(([a, b]) => [-0.4, 0.4].forEach(d => rod([a + d, 9.6, 108], [b + d, 9.6, 108], 0.008, INK, "s", 4)));
  LAMPS.forEach(([i, j]) => lamp(i, j, 62));
  // 타코야키 포장마차
  { const i = 5.2, j = 16.4; B(i - 1.1, j - 0.45, 2.2, 0.9, 16, D("#D9463A", "#6E2620"), 0, {r:0.04}); B(i - 1.15, j - 0.5, 2.3, 1.0, 1.6, WOOD, 16, {r:0.02}); [[-1.05, -0.4], [1.05, -0.4], [-1.05, 0.4], [1.05, 0.4]].forEach(([a, b]) => post(i + a, j + b, 0.03, 44, WOODD, 16, "m", 6));
    quad([i - 1.4, j - 0.75, 66], [i + 1.4, j - 0.75, 66], [i + 1.4, j + 0.9, 58], [i - 1.4, j + 0.9, 58], D("#D9463A", "#6E2620")); for(let k = 0; k < 4; k++) quad([i - 1.4 + k * 0.7 + 0.35, j - 0.76, 66.4], [i - 1.4 + k * 0.7 + 0.7, j - 0.76, 66.4], [i - 1.4 + k * 0.7 + 0.7, j + 0.91, 58.4], [i - 1.4 + k * 0.7 + 0.35, j + 0.91, 58.4], WHITE);
    B(i - 0.7, j - 0.25, 0.9, 0.5, 2, DARK, 17.6, {r:0.02}); for(let k = 0; k < 8; k++) ball(i - 0.58 + (k % 4) * 0.22, j - 0.12 + (k / 4 | 0) * 0.22, 20.4, 0.08, D("#C98A4A", "#5E3E20"), "m", 8);
    B(i + 0.4, j - 0.2, 0.45, 0.3, 1.5, D("#F6EFE0", "#6A655A"), 17.6, {r:0.02}); text("たこ焼き 타코야키", i, j + 0.48, 9, "i", 3.2, D("#FFFFFF", "#F2E6E0")); chochin(i + 1.25, j + 0.7, 46, 0.8); gl(i, j, 30, 40, "#FFC98A", (tm, dk) => dk ? 0.5 : 0); }
  // 금붕어 건지기
  { const [i, j] = TUB; [[-1.2, -0.7], [1.2, -0.7], [-1.2, 0.75], [1.2, 0.75]].forEach(([a, b]) => post(i + a, j + b, 0.03, 60, WOODD, 0, "m", 6));
    quad([i - 1.5, j - 1.0, 68], [i + 1.5, j - 1.0, 68], [i + 1.5, j + 1.05, 60], [i - 1.5, j + 1.05, 60], WHITE); for(let k = 0; k < 4; k++) quad([i - 1.5 + k * 0.75, j - 1.01, 68.4], [i - 1.5 + k * 0.75 + 0.375, j - 1.01, 68.4], [i - 1.5 + k * 0.75 + 0.375, j + 1.06, 60.4], [i - 1.5 + k * 0.75, j + 1.06, 60.4], D("#4E8FD0", "#2A4E78"));
    B(i - 0.95, j - 0.5, 1.9, 1.0, 9, D("#4E8FD0", "#2A4E78"), 0, {r:0.08}); B(i - 0.88, j - 0.43, 1.76, 0.86, 1, D("#9CD6F2", "#2E5672"), 8.6, {r:0.06, cls:"glass"});
    for(let k = 0; k < 7; k++){ const o = ball(i - 0.7 + rnd(k + 2) * 1.4, j - 0.3 + rnd(k + 9) * 0.6, 9.2, 0.07, k % 3 ? D("#F28A4A", "#8A4E2A") : D("#E05A4A", "#7A2E26"), "m", 6); o.scale.set(1.6, 0.4, 0.8); o.rotation.y = rnd(k) * 6; }
    disc(BOWL[0], BOWL[1], 0.2, 0, 7, D("#EAF6FB", "#5A6A76"), "glass", 14); text("金魚すくい 금붕어 건지기", i, j + 1.07, 54, "i", 3.0, D("#D9463A", "#F2A090")); chochin(i - 1.3, j + 0.95, 46, 0.75); }
  // 벚꽃 벤치 · 우체통 · 공항버스 정류장
  [[10.6, 17.6], [12.6, 17.6]].forEach(([i, j]) => { B(i - 0.7, j - 0.2, 1.4, 0.4, 2, WOOD, 11, {r:0.02}); [[-0.6], [0.5]].forEach(([a]) => B(i + a, j - 0.18, 0.1, 0.36, 11, DARK, 0, {r:0.01})); });
  { const i = 18.2, j = 16.0; B(i - 0.22, j - 0.2, 0.44, 0.4, 30, RED, 6, {r:0.06}); post(i, j, 0.06, 6, RED, 0, "m", 8); B(i - 0.16, j + 0.19, 0.32, 0.03, 2, DARK, 27, {r:0}); text("〒", i, j + 0.22, 19, "i", 4.6, D("#FFFFFF", "#F2E6E0")); }
  [14.7, 17.3].forEach(i => post(i, 21.2, 0.04, 62, STEEL, 0, "s", 8)); quad([14.4, 20.6, 66], [17.6, 20.6, 66], [17.6, 21.9, 62], [14.4, 21.9, 62], D("#BFE3F2", "#2A4860"), "glass"); B(14.6, 21.16, 2.8, 0.06, 13, D("#4E8FD0", "#2A4E78"), 44, {r:0.02});
  text("✈️ 공항 가는 버스 · 한국", 16, 21.14, 50.5, "-i", 2.7, D("#FFFFFF", "#F2F2F2")); text("空港バス", 16, 21.24, 50.5, "i", 3.4, D("#FFFFFF", "#F2F2F2"));
  [[0.9, 21.0, "#F4A7B9"], [31.2, 20.8, "#F6E39A"], [9.2, 9.6, "#A8DCC8"], [18.0, 9.5, "#F4A7B9"]].forEach(([i, j, c]) => T.planter(i, j, c));
  // 앞 · 옆 낮은 담
  [[EXT[0], 14.4], [17.6, EXT[2]]].forEach(([a, b]) => B(a, 22.2, b - a, 0.14, 12, D("#D8D2C6", "#48443E"), 0, {r:0.03})); [EXT[0], EXT[2] - 0.14].forEach(i => B(i, 4.4, 0.14, 17.9, 14, D("#D8D2C6", "#48443E"), 0, {r:0.03}));
}
/* 일본다운 것들 (2026-12-01): 성 (천수각) · 해자와 빨간 다리 · 닌자 수리검 마당 · 족욕탕 · 대나무 숲 · 잉어 깃발 · 일본어 한마디 */
function buildIcons(){
  const {B, C, ball, disc, post, text, rod, quad, gl, wallArt, block} = T, ROOFC = D("#4E6E68", "#22322E"), WH = D("#FBF8F0", "#6A665E"), STN = D("#B9B1A3", "#403C37");
  // 성: 돌 받침 두 단 + 흰 벽 세 층 (층마다 처마가 벌어진 지붕) + 금빛 물고기 장식
  const ci = 39.6, cj = 3.3; B(ci - 4.6, cj - 2.8, 9.2, 5.6, 24, STN, 0, {r:0.06}); B(ci - 4.1, cj - 2.4, 8.2, 4.8, 16, D("#C9C0B0", "#4A463F"), 24, {r:0.05});
  wallArt(ci - 4.6, ci + 4.6, cj + 2.82, 0, 24, (c, w, h, dark) => { c.clearRect(0, 0, w, h); let k = 5; for(let y = 2; y < h - 1; y += 9){ let x = -rnd(k++) * 9; while(x < w){ const sw = 12 + rnd(k++) * 10, t = rnd(k++); c.fillStyle = dark ? `rgba(${70 + t * 22 | 0},${66 + t * 20 | 0},${60 + t * 20 | 0},.9)` : `rgba(${170 + t * 40 | 0},${162 + t * 40 | 0},${148 + t * 38 | 0},.95)`; c.beginPath(); c.roundRect(x + 0.8, y + 0.6, sw - 1.6, 7.6, 2.5); c.fill(); x += sw; } } });
  const tier = (w, d, z0, wall, rh, ev) => { B(ci - w / 2, cj - d / 2, w, d, wall, WH, z0, {r:0.02}); const a = w / 2 + ev, b = d / 2 + ev, a2 = w / 2 * 0.74, b2 = d / 2 * 0.74, zb = z0 + wall, zt = zb + rh;
    quad([ci - a, cj + b, zb - 3], [ci + a, cj + b, zb - 3], [ci + a2, cj + b2, zt], [ci - a2, cj + b2, zt], ROOFC); quad([ci - a, cj - b, zb - 3], [ci - a2, cj - b2, zt], [ci + a2, cj - b2, zt], [ci + a, cj - b, zb - 3], ROOFC);
    quad([ci - a, cj - b, zb - 3], [ci - a, cj + b, zb - 3], [ci - a2, cj + b2, zt], [ci - a2, cj - b2, zt], ROOFC); quad([ci + a, cj + b, zb - 3], [ci + a, cj - b, zb - 3], [ci + a2, cj - b2, zt], [ci + a2, cj + b2, zt], ROOFC);
    for(let k = 0; k < Math.round(w / 0.9); k++) B(ci - w / 2 + 0.3 + k * 0.9, cj + d / 2, 0.3, 0.02, wall * 0.42, D("#3A3D42", "#FFE2A8"), z0 + wall * 0.3, {r:0}); return zt; };
  let z = tier(7.0, 3.8, 40, 26, 15, 0.7); z = tier(5.0, 2.8, z, 22, 13, 0.6); z = tier(3.2, 2.0, z, 18, 16, 0.55);
  B(ci - 1.3, cj - 0.08, 2.6, 0.16, 3, ROOFC, z, {r:0.04}); [-1.2, 1.2].forEach(d => { const o = ball(ci + d, cj, z + 6, 0.12, D("#E8C36A", "#B8964A"), "s", 8); o.scale.set(0.7, 1.4, 0.7); });
  B(ci - 1.1, cj + 2.83, 2.2, 0.06, 11, D("#2A2A28", "#18181A"), 26, {r:0.02}); text("크레용성 城", ci, cj + 2.9, 31.5, "i", 4.4, D("#F2D58A", "#C9A85A")); gl(ci, cj + 2.2, 80, 110, "#FFE9C0", (tm, dk) => dk ? 0.3 : 0);
  // 해자 위 빨간 다리
  B(ci - 0.75, 6.3, 1.5, 1.4, 3, D("#D9463A", "#6E2620"), 2, {r:0.05}); [-0.72, 0.66].forEach(d => { B(ci + d, 6.3, 0.06, 1.4, 9, D("#D9463A", "#6E2620"), 5, {r:0.01}); [6.3, 7.64].forEach(j => { post(ci + d + 0.03, j, 0.05, 14, D("#D9463A", "#6E2620"), 2, "m", 6); ball(ci + d + 0.03, j, 17.5, 0.07, D("#E8C36A", "#B8964A"), "s", 6); }); });
  block(33.2, 6.5, ci - 0.8, 7.5, 0.5); block(ci + 0.8, 6.5, 46.0, 7.5, 0.5);
  // 잉어 깃발 (고이노보리)
  post(33.4, 9.5, 0.04, 120, D("#C9CDD2", "#5A5E62"), 0, "s", 6); ball(33.4, 9.5, 122, 0.07, D("#E8C36A", "#B8964A"), "s", 6); [["#2A2A28", 108, 1.0], ["#D9463A", 96, 0.85], ["#4E8FD0", 85, 0.7]].forEach(([c, zz, sc]) => { const o = K.sm(K.cyl(0.14 * sc, 0.05 * sc, 0.9 * sc, 10), C(c), T.X(33.4 + 0.5 * sc), T.hz(zz), T.Z(9.5), null, "m"); o.rotation.z = PI / 2 - 0.12; ball(33.4 + 0.12, 9.5 + 0.12 * sc, zz + 1, 0.035 * sc, D("#FFFFFF", "#C8C8C8"), "m", 5); });
  // 닌자 수리검 마당: 과녁 셋 (가운데가 진짜) · 볏짚 허수아비 · 깃발
  [16.5, 18.2, 19.9].forEach((j, k) => { post(TGT[0] - 0.2, j, 0.05, 30, WOODD, 0, "m", 6); const o = K.sm(K.cyl(0.42, 0.42, 0.1, 18), D("#E9D8B0", "#6A5E44"), T.X(TGT[0]), T.hz(34), T.Z(j), null, "m"); o.rotation.z = PI / 2; [[0.3, "#D9463A"], [0.16, "#FFFFFF"], [0.06, "#D9463A"]].forEach(([r, c], q) => { const d = K.sm(K.cyl(r, r, 0.012, 16), C(c), T.X(TGT[0] + 0.06 + q * 0.008), T.hz(34), T.Z(j), null, "m"); d.rotation.z = PI / 2; }); });
  { const i = 36.2, j = 21.0; post(i, j, 0.05, 30, WOODD, 0, "m", 6); const b = ball(i, j, 24, 0.24, D("#DDB95E", "#6E5A2E"), "m", 10); b.scale.y = 1.4; ball(i, j, 38, 0.16, D("#DDB95E", "#6E5A2E"), "m", 8); rod([i - 0.4, j, 28], [i + 0.4, j, 28], 0.04, D("#CFA94C", "#5E4C26"), "m", 6); }
  post(39.4, 15.3, 0.035, 76, WOODD, 0, "m", 6); B(39.42, 15.29, 0.03, 0.7, 30, D("#2A2A28", "#18181A"), 44, {r:0}); text("忍", 39.46, 15.64, 60, "j", 9, D("#D9463A", "#B5483A")); text("닌자 수련장", 36.6, 14.86, 3, "f", 5.2, D("#8B5A3C", "#C9A26B"));
  [[33.5, 14.8, 39.9], [33.5, 21.9, 39.9]].forEach(([a, j, b]) => { for(let i = a; i <= b; i += 0.8) post(i, j, 0.04, 20 + (Math.round(i * 5) % 3) * 2, D("#7FB86E", "#2E4A2E"), 0, "m", 6); rod([a, j, 14], [b, j, 14], 0.02, WOODD, "m", 4); });
  // 족욕탕 (나무 탕 · 김 · 대나무 물받이 · 온천 원숭이)
  { const {i0, i1, j0, j1} = BATH, wd = D("#A9825A", "#55402C"); B(i0, j0, i1 - i0, 0.4, 9, wd, 0, {r:0.04}); B(i0, j1 - 0.4, i1 - i0, 0.4, 9, wd, 0, {r:0.04}); B(i0, j0, 0.4, j1 - j0, 9, wd, 0, {r:0.04}); B(i1 - 0.4, j0, 0.4, j1 - j0, 9, wd, 0, {r:0.04}); B(i0 + 0.4, j0 + 0.4, i1 - i0 - 0.8, j1 - j0 - 0.8, 6, D("#8FD0E0", "#2E5A66"), 0, {r:0.02, cls:"glass"});
    [[42.2, 17.2], [43.6, 18.2], [44.4, 16.9]].forEach(([i, j], k) => gl(i, j, 16 + k * 4, 20, "#FFFFFF", tm => 0.16 + Math.sin(tm * 0.0015 + k * 2) * 0.08));
    rod([i1 + 0.5, j0 + 0.6, 22], [i1 - 0.5, j0 + 0.8, 12], 0.05, D("#7FB86E", "#2E4A2E"), "m", 6); post(i1 + 0.5, j0 + 0.6, 0.04, 22, D("#7FB86E", "#2E4A2E"), 0, "m", 6);
    const m = D("#B5764A", "#5A3A24"); ball(i0 + 1.0, j0 + 0.9, 9, 0.2, m, "m", 10); ball(i0 + 1.0, j0 + 0.95, 17, 0.15, m, "m", 10); ball(i0 + 1.0, j0 + 1.07, 16.4, 0.09, D("#E8B0A0", "#7A5A50"), "m", 8); B(i0 + 0.88, j0 + 0.83, 0.24, 0.2, 1.4, D("#FFFFFF", "#9A948C"), 21, {r:0.03});
    [i0 - 0.1, i1 + 0.1].forEach(i => post(i, j1 + 0.25, 0.04, 52, WOODD, 0, "m", 6)); B(i0 - 0.1, j1 + 0.22, i1 - i0 + 0.2, 0.06, 4, WOODD, 50, {r:0.01}); for(let k = 0; k < 4; k++) B(i0 + 0.3 + k * 1.02, j1 + 0.235, 0.9, 0.03, 8.5, k % 2 ? D("#FFFFFF", "#8A847C") : D("#2F4A6E", "#1C2C44"), 41.5, {r:0}); text("足湯 족욕", (i0 + i1) / 2, j1 + 0.27, 46, "i", 3.6, D("#FFFFFF", "#F2F2F2")); }
  // 대나무 숲 · 돌등
  for(let k = 0; k < 14; k++){ const a = 45.2 + rnd(k + 2) * 1.0, b = 7.9 + k * 0.5 + rnd(k) * 0.3, hgt = 86 + rnd(k + 7) * 36; post(a, b, 0.04, hgt, D("#7FB86E", "#2E4A2E"), 0, "m", 6); [0.6, 0.8, 0.96].forEach((t, q) => { const o = ball(a + (q - 1) * 0.12, b, hgt * t, 0.22, q % 2 ? D("#8CC478", "#34502E") : D("#4F8E62", "#264A34"), "m", 8); o.scale.set(1, 0.35, 0.6); }); }
  { const i = 44.3, j = 9.4; post(i, j, 0.08, 16, STN, 0, "m", 8); B(i - 0.16, j - 0.16, 0.32, 0.32, 9, STN, 16, {r:0.03}); B(i - 0.1, j - 0.1, 0.2, 0.2, 7, D("#FFF4C2", "#FFE08A"), 17, {r:0.02, cls:"glow"}); B(i - 0.24, j - 0.24, 0.48, 0.48, 3, STN, 25, {r:0.05}); ball(i, j, 30, 0.07, STN, "m", 6); gl(i, j, 21, 22, "#FFD9A0", (tm, dk) => dk ? 0.6 : 0); }
  // 일본어 한마디 코너
  B(TALKJ[0] - 0.7, TALKJ[1] - 0.25, 1.4, 0.5, 17, D("#D9463A", "#6E2620"), 0, {r:0.04}); [TALKJ[0] - 0.75, TALKJ[0] + 0.75].forEach(i => post(i, TALKJ[1] - 0.3, 0.03, 56, WOODD, 0, "m", 6)); B(TALKJ[0] - 0.85, TALKJ[1] - 0.33, 1.7, 0.06, 17, D("#FFFFFF", "#8A847C"), 40, {r:0.02});
  text("にほんご", TALKJ[0], TALKJ[1] - 0.26, 51.5, "i", 3.2, D("#D9463A", "#B5483A")); text("일본어 한마디 🗣️", TALKJ[0], TALKJ[1] - 0.26, 44.5, "i", 2.2, D("#2F4A6E", "#8FA6E8")); text("こんにちは", TALKJ[0], TALKJ[1] + 0.27, 9, "i", 2.8, D("#FFFFFF", "#F2E6E0"));
}
function buildDynamic(){
  const {Merge, dynMesh} = T;
  // 신칸센
  { const M = Merge(), L = 11, c = D("#FFFFFF", "#9AA0A8"); M.add(new THREE.BoxGeometry(L, 0.62, 0.7), c, 0, 0.36, 0); [-1, 1].forEach(s => M.add(new THREE.SphereGeometry(0.42, 12, 8), c, s * L / 2, 0.3, 0, 0, 0, 0, [2.4, 0.78, 0.84]));
    M.add(new THREE.BoxGeometry(L + 0.6, 0.09, 0.71), D("#2F4A9E", "#1C2C5E"), 0, 0.3, 0); for(let k = 0; k < 14; k++) M.add(new THREE.BoxGeometry(0.42, 0.16, 0.72), D("#3A4A5E", "#FFE9A8"), -L / 2 + 0.6 + k * 0.76, 0.5, 0);
    W.train = dynMesh(M.geo()); W.train.position.set(T.X(-20), T.hz(101), T.Z(-1.15)); W.trainT = 0; }
  // 초밥 접시 (컨베이어를 따라 왼쪽→오른쪽으로 돌고 돎)
  W.plates = []; W.pu = 0; W.pSpeed = 0.22; W.sg = null; const pc = [["#F28A6A", "#FFFFFF"], ["#F2C94C", "#FFFFFF"], ["#E05A4A", "#FFFFFF"], ["#F9B8A0", "#2A2A28"], ["#6FBF4A", "#2A2A28"], ["#F28A6A", "#FFFFFF"], ["#F4F1EA", "#E05A4A"]];
  pc.forEach(([top, rice], k) => { const M = Merge(); M.add(new THREE.CylinderGeometry(0.17, 0.13, 0.03, 14), SKIND[k] === "wasabi" ? D("#3A3D42", "#1E2024") : k % 2 ? D("#F6EFE0", "#7A766E") : D("#A9CBEA", "#4E6A88"), 0, 0.015, 0);   // 검은 접시 = 와사비
    [-0.06, 0.06].forEach(x => { M.add(new THREE.SphereGeometry(0.05, 8, 6), D("#FFFFFF", "#9A948C"), x, 0.055, 0, 0, 0, 0, [0.9, 0.7, 1.4]); M.add(new THREE.SphereGeometry(0.05, 8, 6), top, x, 0.085, 0, 0, 0, 0, [0.95, 0.4, 1.5]); });
    const m = dynMesh(M.geo()); W.plates.push(m); });
  // 먹고 쌓는 빈 접시 (초밥 놀이 때만 보임)
  W.stack = Array.from({length:16}, (_, k) => { const M = Merge(); M.add(new THREE.CylinderGeometry(0.15, 0.115, 0.026, 12), k % 2 ? D("#F6EFE0", "#7A766E") : D("#A9CBEA", "#4E6A88"), 0, 0.013, 0); const m = dynMesh(M.geo()); m.visible = false; return m; });
  // 금붕어 (뛰어오르는 물고기 다섯)
  W.fish = T.Shots(5, k => { const M = Merge(), c = k % 2 ? "#F28A4A" : "#E05A4A"; M.add(new THREE.SphereGeometry(0.07, 10, 8), c, 0, 0, 0, 0, 0, 0, [0.8, 1.6, 0.6]); M.add(new THREE.ConeGeometry(0.06, 0.1, 6), c, 0, -0.14, 0); return M.geo(); },
    {aim:true, rest:(m, ok) => { if(ok){ m.rotation.set(PI / 2, rnd(m.id) * 6, 0); m.position.y = T.hz(5); } else m.visible = false; }});
  // 수리검 다섯
  W.stars = T.Shots(5, () => { const M = Merge(); [0, PI / 4].forEach(a => M.add(new THREE.BoxGeometry(0.3, 0.02, 0.07), D("#3A3D42", "#8A8F96"), 0, 0, 0, 0, a, 0)); [PI / 2, PI * 0.75].forEach(a => M.add(new THREE.BoxGeometry(0.3, 0.02, 0.07), D("#3A3D42", "#8A8F96"), 0, 0, 0, 0, a, 0)); return M.geo(); },
    {rest:(m, ok) => { if(ok) m.rotation.set(0, 0, PI / 2); else m.rotation.set(0, 0, 0); }});
  T.glowInit();
}
function animate(tm, dt){
  if(!W || !W.gm) return;
  if(W.train){ W.trainT += dt; const cyc = W.trainT % 16, u = cyc / 4.5; W.train.position.x = T.X(-22 + Math.min(1, u) * 92); W.train.visible = u < 1; }
  W.pu = (W.pu + dt * W.pSpeed) % 1;   // 접시 빠르기는 초밥 놀이가 바꿈
  const L = SUSHI.i1 - SUSHI.i0 - 0.6; W.plates.forEach((m, k) => { const u = ((W.pu + k / W.plates.length) % 1), pi = SUSHI.i0 + 0.3 + u * L; m.position.set(T.X(pi), T.hz(18), T.Z(SUSHI.j));
    if(W.sg && W.sg.gone.has(k) && u < (m.userData.u ?? 0)) W.sg.gone.delete(k);   // 집어 간 접시는 한 바퀴 돌아 다시 나옴
    m.userData.u = u; m.userData.i = pi; const s = W.sg && W.sg.gone.has(k) ? 0 : Math.min(1, u * 12, (1 - u) * 12); m.scale.setScalar(Math.max(0.01, s)); });
  W.fish.tick(tm); W.stars.tick(tm); T.glowTick(tm);
}

export const JAPAN = {
  name:"일본 도쿄",
  gate:GATE, spawnGate:SPAWN,
  seats:[...[2.5, 4.4, 6.3].map(i => ({a:[i, 5.6], h:PI, H:H(14), k:"jp_ramen"})), ...[10.9, 12.7, 14.5, 16.1].map(i => ({a:[i, SUSHI.j + 1.0], h:PI, H:H(14), k:"jp_sushi"})),
    {a:[BATH.i0 + 1.6, BATH.j1 - 0.2], b:[BATH.i1 - 0.6, BATH.j1 - 0.2], h:PI, H:H(9), k:"jp_ashi"}, {a:[BATH.i1 - 0.2, BATH.j0 + 0.8], b:[BATH.i1 - 0.2, BATH.j1 - 0.8], h:-PI / 2, H:H(9), k:"jp_ashi"},
    {a:[10.1, 17.6], b:[11.1, 17.6], h:0, H:H(13), k:"jp_bench"}, {a:[12.1, 17.6], b:[13.1, 17.6], h:0, H:H(13), k:"jp_bench"}],
  sitLines:{jp_ramen:["후루룩~ 면이 쫄깃해 🍜", "이타다키마스! (잘 먹겠습니다) 🙏", "국물까지 다 마실 거야 😋"], jp_sushi:["연어 접시 또 온다! 🍣", "달걀 초밥이 제일 좋아 🥚", "접시 몇 개 쌓았지? 하나 둘 셋…"],
    jp_ashi:["아~ 발이 뜨끈뜨끈 ♨️", "발가락이 꼬물꼬물 🦶", "원숭이도 온천을 한대 🐒", "기모치이이~ (기분 좋다) 😌"],
    jp_bench:["벚꽃잎이 머리에 앉았어 🌸", "후지산이 저기 보인다 🗻", "신칸센 진짜 빠르다! 🚄"]},
  use:[
    {at:[4.4, 6.5], k:"ramen", h:PI, r:0.7},
    {at:[13.6, SUSHI.j + 1.9], k:"sushi", h:PI, r:0.8},
    {at:[21.0, 5.5], k:"conbini", h:PI, r:0.8},
    {at:[26.9, 5.3], k:"vend", h:PI, r:0.75},
    {at:[30.2, 5.9], k:"gacha", h:PI, r:0.8},
    {at:[5.2, 17.8], k:"tako", h:PI, r:0.75},
    {at:LINE, k:"kingyo", h:PI, r:0.85},
    {at:[9.4, 16.2], k:"photo", h:0.6, r:0.8},
    {at:NLINE, k:"shuri", h:-PI / 2, r:0.9}, {at:[39.6, 8.9], k:"castle", h:PI, r:0.9}, {at:[TALKJ[0], TALKJ[1] + 1.3], k:"talk", h:PI, r:0.85}],
  npc:{jchef:[4.4, 4.02, 0], jsushi:[13.5, 4.75, 0], jtako:[5.2, 15.55, 0], jhana:[24.2, 17.3, -1.3], jclerk:[20.2, 4.95, 0.3], jninja:[38.9, 16.4, -1.9], jsensei:[TALKJ[0], TALKJ[1] - 0.85, 0]},
  /* 회전초밥 놀이 (2026-12-01 감독님 "초밥집 앉아서 초밥 먹기 재밌겠네 빨리 움직이니까"): 앉은 자리 앞에 온 접시를 집음 */
  sushi:{
    seats:SSEAT.map(i => ({i, j:SUSHI.j + 1.0, H:H(14)})),
    start(i){ if(!W) return; W.sg = {i, gone:new Set()}; this.stack(0); },
    stop(){ if(!W) return; W.sg = null; W.pSpeed = 0.22; this.stack(0); },
    speed(v){ if(W) W.pSpeed = v; },
    grab(reach = 0.3){ if(!W || !W.sg) return null; let best = null; W.plates.forEach((m, k) => { if(W.sg.gone.has(k)) return; const d = Math.abs((m.userData.i ?? -9) - W.sg.i); if(d <= reach && (!best || d < best.d)) best = {k, d}; }); if(!best) return null; W.sg.gone.add(best.k); return {k:best.k, kind:SKIND[best.k], d:best.d}; },
    stack(n){ if(!W || !W.stack) return; const i = (W.sg ? W.sg.i : SSEAT[1]) - 0.42; W.stack.forEach((m, k) => { m.visible = k < n; if(k < n) m.position.set(T.X(i + (k >= 8 ? 0.34 : 0)), T.hz(18) + (k % 8) * 0.03, T.Z(SUSHI.j + 0.34)); }); },
    plates(){ return W ? W.plates.map((m, k) => ({k, kind:SKIND[k], i:m.userData.i, gone:!!(W.sg && W.sg.gone.has(k))})) : []; }},
  /* 수리검: ok면 가운데 과녁에 꽂힘, 아니면 과녁 옆으로 빗나가 떨어짐 */
  shuri:{pot:TGT, line:NLINE, face:-PI / 2,
    throw(n, ok){ if(!W || !W.stars) return; const r = rnd(n + (K.clock() % 61)); W.stars.throw(n, [NLINE[0] - 0.3, NLINE[1], 30], ok ? [TGT[0] + 0.12, TGT[1] + (r - 0.5) * 0.2, 34 + (rnd(n + 3) - 0.5) * 5] : [TGT[0] - 0.5, TGT[1] + (r < 0.5 ? -0.75 : 0.75), 2], ok, 0.12, 380); },
    reset(){ if(W && W.stars) W.stars.reset(); }},
  /* 금붕어 건지기: ok면 금붕어가 그릇으로 뛰어듦, 아니면 다시 물속으로 */
  kingyo:{pot:TUB, line:LINE, face:PI,
    throw(n, ok){ if(!W || !W.fish) return; const a = [TUB[0] - 0.5 + rnd(n + (K.clock() % 97)) * 1.0, TUB[1], 10]; W.fish.throw(n, a, ok ? [BOWL[0], BOWL[1], 6] : [a[0] + 0.3, TUB[1] + 0.2, 8], ok, ok ? 0.75 : 0.5, ok ? 700 : 520); },
    reset(){ if(W && W.fish) W.fish.reset(); }},
};

const def = {
  id:"japan",
  zones:{
    jp_shops:{name:"가게 골목", color:"#D9463A", rect:[EXT[0], EXT[1], EXT[2], 10.4], label:[16, 10.4, "bottom"]},
    jp_road:{name:"큰길", color:"#8A8F96", rect:[EXT[0], 10.4, EXT[2], 14.2], label:[4, 14.2, "bottom"]},
    jp_fest:{name:"벚꽃 마당", color:"#F4A7C0", rect:[EXT[0], 14.2, 33, EXT[3]], label:[20, EXT[3], "bottom"]},
    jp_castle:{name:"성 · 닌자 마당", color:"#4E6E68", rect:[33, EXT[1], EXT[2], EXT[3]], label:[39.6, EXT[3], "bottom"]}},
  outline:[[EXT[0], EXT[1]], [EXT[2], EXT[1]], [EXT[2], EXT[3]], [EXT[0], EXT[3]]],
  walk:[[EXT[0], 4.5], [EXT[2], 4.5], [EXT[2], 22.15], [EXT[0], 22.15]],
  ext:EXT,
  top:5.0,
  allPts:V => [V(EXT[0], 0, EXT[1]), V(EXT[2], 0, EXT[1]), V(EXT[2], 0, EXT[3]), V(EXT[0], 0, EXT[3]), V(EXT[0], 4.0, EXT[1]), V(EXT[2], 4.0, EXT[1]), V(13, 5.0, -3)],
  lamps:[[4.4, 6, 2.6], [13.5, 7, 2.6], [22, 6, 2.8], [30, 6.5, 2.4], [5.2, 17, 2.4], [22.4, 17.5, 2.6], [16, 20, 2.6], [39.6, 8.5, 3.2], [37, 18, 2.8], [43.2, 17.6, 2.4]],
  glow:{color:0xFFC98A, at:[16, 9, 2.0]},
  eggs:[],
  people:[],
  paintFloor(c, dark, KIT){ if(!K && KIT) K = KIT; paint(c, dark); },
  build(KIT){
    K = KIT; LG.length = 0; W = {recolor:[], glows:[], extraBoxes:[]}; T = kit(K, W, LG);
    const egg = (id, at, emo, lines) => ({id, at, emo, lines});
    def.eggs = [
      egg("jp_fuji", [13, -3, 150], ["🗻", "❄️"], ["후지산이다! 꼭대기에 눈이 있어 🗻", "일본에서 제일 높은 산이래"]),
      egg("jp_train", [16, -1.1, 108], ["🚄", "💨"], ["신칸센! 한 시간에 300km나 간대 🚄", "눈 깜짝할 새 지나갔어 💨"]),
      egg("jp_tower", [29.5, -1, 150], ["🗼", "✨"], ["빨간 도쿄 타워 🗼", "밤에 불 켜지면 더 예쁘대 ✨"]),
      egg("jp_neko", [27.6, 5.6, 40], ["🐱", "🪙"], ["마네키네코! 복을 부르는 고양이래 🐱", "손을 까딱까딱~ 어서 옵쇼 🪙"]),
      egg("jp_post", [18.2, 16.0, 36], ["📮", "✉️"], ["일본 우체통은 빨간색이네 📮", "아빠한테 엽서 보낼까? ✉️"]),
      egg("jp_pole", [12.0, 9.6, 90], ["⚡", "🐦"], ["전깃줄이 진짜 많다! 만화에서 본 거 ⚡", "참새가 줄에 앉아 있어 🐦"]),
      egg("jp_sakura", [11.5, 16.4, 80], ["🌸", "💕"], ["벚꽃이 눈처럼 내려 🌸", "꽃잎 잡으면 소원이 이루어진대 💕"]),
      egg("jp_stop", [9.2, 12.9, 4], ["🛑", "👀"], ["'토마레'는 멈추라는 뜻이래 🛑", "일본은 차가 왼쪽으로 다녀! 👀"]),
      egg("jp_lantern", [0.9, 4.75, 46], ["🏮", "🍜"], ["빨간 등이 켜지면 가게 문 연 거래 🏮"]),
      egg("jp_gacha", [30.0, 4.7, 30], ["🎰", "😆"], ["가챠 기계가 여덟 대나! 뭐가 나올까 😆"])];
    def.eggs.push(egg("jp_castle", [39.6, 3.3, 150], ["🏯", "✨"], ["일본 성이다! 층층이 지붕이 멋져 🏯", "꼭대기 금빛 물고기는 불을 막아 준대 ✨"]), egg("jp_koi", [33.9, 9.5, 100], ["🎏", "🌬️"], ["잉어 깃발! 어린이날에 다는 거래 🎏", "아빠 잉어 엄마 잉어 아기 잉어 🌬️"]),
      egg("jp_monkey", [BATH.i0 + 1.0, BATH.j0 + 0.95, 20], ["🐒", "♨️"], ["원숭이가 수건 쓰고 온천 중 🐒", "얼굴이 빨개졌어 ♨️"]), egg("jp_bamboo", [45.6, 11, 90], ["🎋", "🍃"], ["대나무 숲이 사락사락 🎋", "바람 소리가 시원해 🍃"]), egg("jp_bridge", [39.6, 7.0, 16], ["🌉", "🐟"], ["빨간 다리 아래 잉어가 지나가 🐟"]));
    buildShops(); buildStreet(); buildIcons(); [[34.4, 9.0, 1.0], [45.0, 13.4, 0.95], [40.6, 21.2, 0.9]].forEach(([i, j, s]) => sakura(i, j, s)); SAKURA.forEach(([i, j, s]) => sakura(i, j, s)); buildDynamic();
    const RR = KIT.R; if(document.fonts && !document.fonts.check(`40px ${K.FONT}`)) document.fonts.load(`40px ${K.FONT}`).then(() => { if(RR && RR.atlas) RR.atlas.paint(!!RR.dark); }).catch(() => {});
  },
  init(KIT){ LG.forEach(g => g.dispose()); LG.length = 0; },
  tick(KIT, now, t, dt){ T.boxTick(KIT); animate(KIT.clock ? KIT.clock() : now, Math.min(0.05, dt || 0.016)); },
  theme(KIT, dark){ if(W && T) T.recolor(dark); },
};
export default def;
