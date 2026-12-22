/* 크레용마트 3D (2026-12-01 감독님 "전통시장도 별로... 우린 마트를 좋아해" → "그래 좋다") — tower3d_floor.js 층 정의, 유나 모드로만 감
   타워 동쪽 아치에서 고르면 아래 가운데 자동문 (17, 23.9) 앞에 섬. 실내 (인형집처럼 앞은 낮게). 칸 i 0~34 · j 0~24
   - 먼 쪽 벽: 정육 · 수산(수조) · 유제품 냉장고      - 왼쪽: 과일 · 채소        - 가운데: 진열대 네 줄 (과자 · 라면 · 음료 · 생활)
   - 오른쪽 위: 장난감 나라 · 아이스크림 냉동고        - 아래 왼쪽: 계산대 셋     - 아래 가운데: 자동문 · 쪽지 책상 · 카트
   - 아래 오른쪽: 푸드코트 (핫도그 · 피자)             - 시식 코너: 셋째 진열대 끝
   움직이는 것: 타고 도는 카트 (MART.cart.at(u) → 유나 자리, 카트가 따라옴) */
import { kit, paintKit, PI, rnd, D, H, THREE } from "./floor3d_kit.js";

const EXT = [-0.5, -0.5, 34.5, 24.5];
const GATE = [17, 23.9], SPAWN = [17, 21.6, PI];
const GON = [[9.0, 5.5, 14.5, "과자"], [12.6, 5.5, 14.5, "라면"], [16.2, 5.5, 13.4, "음료"], [19.8, 5.5, 14.5, "생활"]];
const PAL = [["#F2C94C", "#E8607F", "#F28A4A", "#FF8FB8", "#FFFFFF", "#9B6ADE"], ["#E05A4A", "#F28A4A", "#F2C94C", "#B5332A", "#FFFFFF", "#2A2A28"],
  ["#4E8FD0", "#62BCA8", "#F28A4A", "#B9E3F5", "#8CC478", "#E8607F"], ["#A9CBEA", "#FFFFFF", "#C8B4D0", "#72C4AE", "#F6E39A", "#F4A7B9"]];
const CHECK = [4.5, 8.0, 11.5];
const PATH = [[19.2, 21.0], [19.2, 16.7], [7.6, 16.7], [7.6, 4.5], [22.8, 4.5], [22.8, 16.7], [19.2, 16.7], [19.2, 21.0]];
const SAMPLE = [16.65, 15.05];
const STANDS = [[SAMPLE[0], SAMPLE[1], "왕만두", "pan"], [9.6, 2.5, "불고기", "grill"], [27.5, 2.25, "요구르트", "cup"], [5.2, 14.05, "수박", "melon"], [24.9, 15.4, "소시지", "saus"]];   // 2026-12-01 감독님 "마트의 꽃은 시식이지"
const CEIL = [5, 12, 19, 26, 32].flatMap(i => [4, 11, 18].map(j => [i, j]));

let K = null, W = null, T = null;
const LG = [];
const WALL = D("#F4F1EA", "#3E3C39"), WALL2 = D("#E6E1D8", "#34322F"), TEAL = D("#3A8A78", "#245248"), RED = D("#E05A4A", "#7A2E26"), WHITE = D("#FFFFFF", "#8A847C"),
  STEEL = D("#C9CDD2", "#5A5E62"), DARK = D("#3A3D42", "#24262A"), WOOD = D("#D9B98F", "#6B5440"), SHELF = D("#EDEAE4", "#56534E"), GLASS = D("#CFEAF5", "#2A4050"), INK = "#2A2A28";

function paint(c, dark){
  const p = paintKit(c, dark, K), v = p.v;
  p.rect(EXT[0], EXT[1], EXT[2], EXT[3], v("#F1ECE2", "#45423D"));
  for(let i = 0; i <= 34; i += 2) p.line(i, EXT[1], i, EXT[3], v("rgba(120,100,70,.09)", "rgba(0,0,0,.22)"), 0.02);
  for(let j = 0; j <= 24; j += 2) p.line(EXT[0], j, EXT[2], j, v("rgba(120,100,70,.09)", "rgba(0,0,0,.22)"), 0.02);
  p.rr(0.2, 3.6, 7.0, 15.4, 0.4, v("#DCEBCB", "#33412E")); p.rr(24.2, 3.0, 34.2, 10.6, 0.4, v("#F9DDE6", "#4A3540")); p.rr(24.2, 11.4, 33.0, 14.2, 0.3, v("#D6E8F5", "#2E3F4E"));
  p.rr(5.4, 0.2, 34, 3.0, 0.3, v("#E4EEF2", "#333C40"));
  for(let i = 26.5; i < 34.2; i += 1) for(let j = 16.2; j < 24.2; j += 1) if(((i + j) | 0) % 2) p.rect(i, j, Math.min(34.2, i + 1), Math.min(24.2, j + 1), v("#F9DDBB", "#4E4030"));
  p.rect(3.6, 20.5, 13.2, 20.62, v("#F2C94C", "#8A7430")); CHECK.forEach((i, k) => p.text(String(k + 1), i + 1.35, 17.6, 9, v("rgba(58,138,120,.5)", "rgba(114,196,174,.35)")));
  p.rr(15.2, 22.3, 18.8, 24.2, 0.2, v("#3A8A78", "#245248")); p.text("어서 오세요", 17, 23.2, 7, v("#FFFFFF", "#CFE8E0"));
  [[19.2, 19, -PI / 2], [13.4, 16.7, PI], [7.6, 10.5, -PI / 2], [15, 4.5, 0], [22.8, 10.5, PI / 2]].forEach(([i, j, a]) => p.text("➜", i, j, 9, v("rgba(232,160,74,.5)", "rgba(240,174,94,.3)"), 800, a));
  if(dark) CEIL.forEach(([i, j]) => p.glow(i, j, 3.6, "rgba(255,240,215,.13)"));
}

/* ---------- 벽 · 자동문 ---------- */
function buildShell(){
  const {B, text, gl, wallArt, post} = T;
  B(EXT[0], EXT[1], 35, 0.3, 150, WALL, 0, {r:0.02}); B(EXT[0], -0.2, 35, 0.05, 20, TEAL, 118, {r:0}); B(EXT[0], -0.2, 35, 0.04, 3, RED, 114, {r:0});
  text("CREYONG MART", 17, -0.14, 128, "i", 11, D("#FFFFFF", "#E6F2EE")); text("크레용마트 · 오늘도 신선하게", 28.6, -0.14, 128, "i", 4.2, D("#FFE08A", "#C9B060"));
  [[EXT[0], 0.3], [EXT[2] - 0.3, -0.3]].forEach(([i]) => { B(i, EXT[1], 0.3, 9.5, 120, WALL2, 0, {r:0.02}); B(i, 9.0, 0.3, 15.5, 50, WALL2, 0, {r:0.02}); });
  // 앞: 낮은 유리벽 + 자동문 틀
  [[EXT[0], 15.3], [18.7, EXT[2]]].forEach(([a, b]) => { B(a, 24.2, b - a, 0.12, 8, WALL2, 0, {r:0.02}); B(a, 24.23, b - a, 0.05, 20, GLASS, 8, {r:0, cls:"glass"}); });
  [15.3, 18.7].forEach(i => post(i, 24.26, 0.07, 74, TEAL, 0, "m", 10)); B(15.2, 24.16, 3.6, 0.2, 13, TEAL, 70, {r:0.03}); text("나가는 문 🚪", 17, 24.16, 76.5, "-i", 4.2, D("#FFFFFF", "#E6F2EE")); text("크레용마트", 17, 24.36, 76.5, "i", 5, D("#FFFFFF", "#E6F2EE"));
  [[15.36, 0.75], [17.9, 0.75]].forEach(([i, w]) => B(i, 24.25, w, 0.03, 62, GLASS, 4, {r:0, cls:"glass"}));
  CEIL.forEach(([i, j]) => { B(i - 1.2, j - 0.12, 2.4, 0.24, 2, D("#FFFFFF", "#FFF4D8"), 150, {r:0.04, cls:"glow"}); gl(i, j, 148, 60, "#FFF2D8", (tm, dk) => dk ? 0.45 : 0); });
  // 통로 이름표 (천장에 매달림)
  GON.forEach(([i, j0, j1, nm], k) => { const ci = i + 0.45 + 1.35; post(ci, 10, 0.012, 60, STEEL, 86, "s", 4); B(ci - 0.75, 9.97, 1.5, 0.06, 13, [TEAL, RED, D("#4E8FD0", "#2A4E78"), D("#E8A04A", "#7A5626")][k], 72, {r:0.02}); text(nm, ci, 10.03, 78.5, "i", 5.2, D("#FFFFFF", "#E6E6E6")); });
}
/* ---------- 진열대 ---------- */
function gondola(i0, j0, j1, pal, seed){
  const {B, C} = T, w = 0.9, hgt = 46;
  B(i0, j0, w, j1 - j0, 3, DARK, 0, {r:0.01}); B(i0 + w / 2 - 0.04, j0, 0.08, j1 - j0, hgt, SHELF, 3, {r:0}); [15, 28, 41].forEach(z => B(i0, j0, w, j1 - j0, 1.2, SHELF, z, {r:0}));
  [j0 - 0.06, j1].forEach(j => B(i0 - 0.02, j, w + 0.04, 0.06, hgt + 3, SHELF, 0, {r:0}));
  [[4.2, 0], [16.2, 1], [29.2, 2]].forEach(([z, r]) => [0.03, w - 0.39].forEach((di, sd) => { let j = j0 + 0.06, k = seed + r * 97 + sd * 31;
    while(j < j1 - 0.36){ const len = [0.3, 0.4, 0.5][(rnd(k++) * 3) | 0], hh = [6, 8, 10][(rnd(k++) * 3) | 0]; B(i0 + di, j, 0.36, Math.min(len, j1 - 0.04 - j), hh, C(pal[(rnd(k++) * pal.length) | 0]), z, {r:0}); j += len + 0.04; } }));
  // 끝 진열 (카메라 쪽)
  B(i0 - 0.05, j1 + 0.02, w + 0.1, 0.5, 14, C(pal[0]), 0, {r:0.03}); for(let k = 0; k < 6; k++) B(i0 + 0.02 + (k % 3) * 0.3, j1 + 0.08 + ((k / 3) | 0) * 0.22, 0.26, 0.18, 9, C(pal[(k + 2) % pal.length]), 14, {r:0.02});
}
function buildAisles(){
  const {B, C, ball, disc, post, text} = T;
  GON.forEach(([i, j0, j1], k) => gondola(i, j0, j1, PAL[k], 11 + k * 173));
  B(GON[2][0] + 0.1, GON[2][2] + 0.6, 0.7, 0.06, 9, D("#FFE08A", "#8A7430"), 36, {r:0.02}); post(GON[2][0] + 0.45, GON[2][2] + 0.63, 0.015, 36, STEEL, 0, "s", 4); text("1+1", GON[2][0] + 0.45, GON[2][2] + 0.67, 40.5, "i", 5, D("#E05A4A", "#B5483A"));
  // 시식 코너 다섯
  STANDS.forEach(([i, j, nm, kind]) => { B(i - 0.6, j - 0.25, 1.2, 0.5, 17, WHITE, 0, {r:0.03}); B(i - 0.62, j + 0.22, 1.24, 0.04, 10, RED, 4, {r:0.01}); text("시식 · " + nm, i, j + 0.27, 9, "i", 3.0, D("#FFFFFF", "#F2E6E0"));
    post(i + 0.52, j - 0.18, 0.012, 24, STEEL, 17, "s", 4); B(i + 0.3, j - 0.2, 0.46, 0.03, 9, D("#F2C94C", "#8A7430"), 40, {r:0.01}); text("시식", i + 0.53, j - 0.16, 44.5, "i", 3.0, D("#D9463A", "#B5483A"));
    disc(i + 0.36, j + 0.08, 0.05, 17, 5, D("#F4F1EA", "#7A766E"), "s", 10); for(let k = 0; k < 5; k++) post(i + 0.36 + (k - 2) * 0.012, j + 0.08, 0.004, 4, WOOD, 22, "m", 4);
    if(kind === "pan"){ disc(i - 0.2, j, 0.24, 17, 2.4, DARK, "s", 16); [[-0.3, -0.06], [-0.14, 0.07], [-0.2, -0.1], [-0.08, -0.04]].forEach(([a, b]) => { const o = ball(i + a, j + b, 20.4, 0.06, D("#F6EBD2", "#8A8270"), "m", 8); o.scale.y = 0.7; }); }
    else if(kind === "grill"){ B(i - 0.5, j - 0.18, 0.6, 0.36, 2.4, DARK, 17, {r:0.03}); for(let k = 0; k < 6; k++){ const o = ball(i - 0.42 + (k % 3) * 0.2, j - 0.08 + (k / 3 | 0) * 0.16, 20, 0.07, D("#8A4A2A", "#44241A"), "m", 6); o.scale.y = 0.4; } }
    else if(kind === "cup"){ for(let k = 0; k < 6; k++){ post(i - 0.45 + (k % 3) * 0.22, j - 0.08 + (k / 3 | 0) * 0.17, 0.05, 4.5, WHITE, 17, "m", 8); disc(i - 0.45 + (k % 3) * 0.22, j - 0.08 + (k / 3 | 0) * 0.17, 0.045, 21.5, 0.4, C(k % 2 ? "#F9C3D6" : "#F6E39A"), "m", 8); } }
    else if(kind === "melon"){ disc(i - 0.22, j, 0.26, 17, 1, D("#F4F1EA", "#7A766E"), "s", 14); for(let k = 0; k < 7; k++) B(i - 0.38 + (k % 4) * 0.1, j - 0.1 + (k / 4 | 0) * 0.12, 0.08, 0.08, 2.6, D("#E8504A", "#7A2A26"), 18, {r:0.01}); const o = ball(i - 0.52, j - 0.1, 17, 0.2, D("#2F7A46", "#1A4226"), "m", 10); o.scale.y = 0.5; }
    else { disc(i - 0.22, j, 0.26, 17, 1, D("#F4F1EA", "#7A766E"), "s", 14); for(let k = 0; k < 6; k++){ const o = K.sm(K.cyl(0.035, 0.035, 0.12, 8), D("#C9603A", "#6A3220"), T.X(i - 0.36 + (k % 3) * 0.14), T.hz(19.4), T.Z(j - 0.06 + (k / 3 | 0) * 0.13), null, "m"); o.rotation.z = PI / 2; } } });
  // 과일 · 채소 (왼쪽 벽 계단 진열 + 섬 진열대)
  [[0.3, 22], [0.85, 14], [1.4, 6]].forEach(([i, z]) => B(i, 4.2, 0.6, 10.6, z, D("#8B5A3C", "#4A3222"), 0, {r:0.02}));
  const FR = [["#E05A4A", 0.11], ["#F28A4A", 0.11], ["#F2C94C", 0.1], ["#8CC478", 0.12], ["#9B6ADE", 0.08], ["#E8607F", 0.1]];
  for(let s = 0; s < 6; s++){ const [c, r] = FR[s], j0 = 4.5 + s * 1.7; [[0.6, 22], [1.15, 14], [1.7, 6]].forEach(([i, z]) => { for(let k = 0; k < 6; k++) ball(i + (k % 2) * 0.2 - 0.1, j0 + (k / 2 | 0) * 0.42, z + r * 28, r, C(c), "m", 8); }); }
  [[5.2, 6.2, "#2F7A46", "수박"], [5.2, 11.4, "#8CC478", "배추"]].forEach(([i, j, c, nm], q) => { B(i - 0.8, j - 1.2, 1.6, 2.4, 13, WOOD, 0, {r:0.04}); B(i - 0.86, j - 1.26, 1.72, 2.52, 2.5, D("#3A8A78", "#245248"), 13, {r:0.03});
    for(let k = 0; k < 6; k++){ const o = ball(i - 0.4 + (k % 2) * 0.8, j - 0.8 + (k / 2 | 0) * 0.8, 23, q ? 0.3 : 0.34, C(c), "m", 12); if(q) o.scale.y = 0.8; }
    post(i, j - 1.24, 0.012, 22, STEEL, 15, "s", 4); B(i - 0.4, j - 1.27, 0.8, 0.05, 8, D("#FFFFFF", "#8A847C"), 36, {r:0.02}); text(nm, i, j - 1.21, 40, "i", 3.6, D("#2F7466", "#BFEDE0")); });
  text("과일 · 채소", -0.19, 9.5, 62, "j", 5.5, D("#2F7466", "#BFEDE0"));
}
/* ---------- 먼 쪽: 정육 · 수산 · 유제품 ---------- */
function buildBack(){
  const {B, C, ball, text, wallArt} = T;
  [[6, 13, "정육", "#E8607F"], [13.6, 19.8, "수산", "#4E8FD0"]].forEach(([a, b, nm, c]) => { B(a, 0.5, b - a, 1.1, 20, WHITE, 0, {r:0.03}); B(a + 0.05, 0.6, b - a - 0.1, 0.95, 9, GLASS, 20, {r:0.05, cls:"glass"}); B(a, 0.45, b - a, 0.06, 8, C(c), 30, {r:0});
    text(nm, (a + b) / 2, -0.19, 62, "i", 6.5, C(c)); });
  for(let k = 0; k < 10; k++){ const o = ball(6.5 + k * 0.66, 1.05, 22.4, 0.2, C(k % 3 ? "#D94A5A" : "#F2A0A8"), "m", 8); o.scale.set(1.3, 0.35, 0.9); }
  B(13.7, 0.62, 6.0, 0.9, 1.6, D("#EAF4FA", "#5A6A78"), 20, {r:0.02}); for(let k = 0; k < 8; k++){ const o = ball(14.2 + k * 0.72, 1.05, 23, 0.22, C(k % 2 ? "#8FA8C0" : "#C9D6E2"), "s", 8); o.scale.set(1.5, 0.3, 0.55); o.rotation.y = 0.4; }
  // 수조
  B(20.4, 0.45, 2.3, 1.15, 12, D("#3A3D42", "#24262A"), 0, {r:0.03}); B(20.45, 0.5, 2.2, 1.05, 28, D("#9CCBE6", "#2E4C66"), 12, {r:0.03, cls:"glass"}); [[20.9, 16], [21.5, 20], [22.1, 15]].forEach(([i, z], k) => { const o = ball(i, 1.0, z + 6, 0.2, C(k % 2 ? "#F28A4A" : "#E05A4A"), "m", 10); o.scale.set(1.2, 0.5, 0.9); }); text("오늘의 꽃게", 21.55, 1.63, 6, "i", 2.6, D("#FFFFFF", "#D6E6F0"));
  // 유제품 냉장고
  B(23.4, 0.3, 10.4, 0.55, 64, WHITE, 0, {r:0.03}); B(23.4, 0.25, 10.4, 1.0, 5, D("#4E8FD0", "#2A4E78"), 64, {r:0.03}); text("우유 · 요구르트 · 치즈", 28.6, 1.27, 66.5, "i", 3.6, D("#FFFFFF", "#D6E6F0"));
  [[6, ["#FFFFFF", "#A9CBEA", "#F4A7B9"]], [24, ["#F6E39A", "#FFFFFF", "#A8DCC8"]], [42, ["#FFFFFF", "#F9C99B", "#C8B4D0"]]].forEach(([z, pal], r) => { B(23.5, 0.85, 10.2, 0.4, 1.2, STEEL, z - 1.2, {r:0}); for(let k = 0; k < 24; k++) B(23.6 + k * 0.42, 0.92, 0.3, 0.26, 10 + (k + r) % 3 * 2, C(pal[(k + r) % 3]), z, {r:0}); });
}
/* ---------- 장난감 나라 · 냉동고 ---------- */
function buildToys(){
  const {B, C, ball, disc, post, text, rod} = T, RB = ["#F4A7B9", "#F9C99B", "#F6E39A", "#A8DCC8", "#A9CBEA", "#C8B4D0"];
  B(33.3, 3.4, 0.9, 7.0, 34, D("#FFFFFF", "#6A6660"), 0, {r:0.03}); [11, 22].forEach(z => B(33.25, 3.4, 0.95, 7.0, 1.2, D("#F4A7B9", "#7A5866"), z, {r:0}));
  for(let r = 0; r < 3; r++) for(let k = 0; k < 9; k++) B(33.4, 3.6 + k * 0.74, 0.5, 0.5, 8, C(RB[(k + r * 2) % 6]), r * 11 + 1.5, {r:0.05});
  B(24.8, 3.2, 8.3, 0.8, 26, D("#FFFFFF", "#6A6660"), 0, {r:0.03}); for(let k = 0; k < 10; k++){ const i = 25.1 + k * 0.8; if(k % 3 === 0){ ball(i + 0.2, 3.6, 31, 0.2, C(["#C98A52", "#F4A7B9", "#A9CBEA", "#FFFFFF"][k / 3 | 0]), "m", 10); ball(i + 0.2, 3.62, 38, 0.13, C(["#C98A52", "#F4A7B9", "#A9CBEA", "#FFFFFF"][k / 3 | 0]), "m", 8); } else B(i, 3.4, 0.44, 0.4, 9 + k % 2 * 4, C(RB[k % 6]), 26, {r:0.04}); }
  text("장난감 나라", 28.9, 4.03, 14, "i", 6, D("#E8607F", "#F4A7B9"));
  // 큰 곰돌이
  { const i = 31.8, j = 5.6, c = D("#C98A52", "#5E3E24"), c2 = D("#F0D0B0", "#6E5A48"); const b = ball(i, j, 14, 0.5, c, "m", 14); b.scale.y = 1.05; ball(i, j + 0.05, 34, 0.38, c, "m", 14); [-0.3, 0.3].forEach(d => { ball(i + d, j, 44, 0.14, c, "m", 8); ball(i + d * 1.5, j + 0.2, 16, 0.17, c, "m", 8); ball(i + d * 1.1, j + 0.42, 5, 0.2, c, "m", 8); });
    ball(i, j + 0.36, 32, 0.16, c2, "m", 10); ball(i, j + 0.5, 34, 0.045, INK, "s", 6); [-0.13, 0.13].forEach(d => ball(i + d, j + 0.34, 38.5, 0.035, INK, "s", 6)); B(i - 0.22, j + 0.2, 0.44, 0.2, 4, D("#E05A4A", "#7A2E26"), 22, {r:0.08}); }
  // 공 바구니 · 풍선 · 로봇
  disc(27.0, 7.0, 0.62, 0, 15, D("#FFFFFF", "#6A6660"), "s", 18); for(let k = 0; k < 22; k++){ const a = rnd(k) * 6.28, r = rnd(k + 9) * 0.45; ball(27.0 + Math.cos(a) * r, 7.0 + Math.sin(a) * r, 16 + rnd(k + 3) * 6, 0.14, C(RB[k % 6]), "m", 8); }
  [[25.4, 6.0, 0], [25.7, 6.25, 2], [25.3, 6.4, 4]].forEach(([i, j, k]) => { post(i, j, 0.006, 58 + k * 3, D("#FFFFFF", "#8A847C"), 0, "m", 4); const o = ball(i, j, 64 + k * 3, 0.2, C(RB[k]), "s", 12); o.scale.y = 1.2; });
  { const i = 29.4, j = 8.6, c = D("#A9CBEA", "#4E6A88"); B(i - 0.2, j - 0.14, 0.4, 0.28, 13, c, 7, {r:0.04}); B(i - 0.15, j - 0.12, 0.3, 0.24, 8, D("#E6EEF5", "#6A7A88"), 20, {r:0.04}); [-0.12, 0.08].forEach(d => B(i + d, j - 0.06, 0.07, 0.12, 7, DARK, 0, {r:0.02})); [-0.07, 0.07].forEach(d => ball(i + d, j + 0.13, 24.5, 0.03, D("#FFE08A", "#FFD060"), "glow", 6)); post(i, j, 0.01, 4, DARK, 28, "s", 4); ball(i, j, 32.5, 0.03, RED, "m", 6); }
  // 냉동고 둘
  [[24.6, 28.4], [28.7, 32.5]].forEach(([a, b]) => { B(a, 12.0, b - a, 1.4, 17, WHITE, 0, {r:0.05}); B(a + 0.08, 12.08, b - a - 0.16, 1.24, 2, D("#BFE3F2", "#2A4860"), 17, {r:0.04, cls:"glass"});
    for(let k = 0; k < 10; k++) B(a + 0.2 + (k % 5) * ((b - a - 0.5) / 5), 12.2 + (k / 5 | 0) * 0.55, 0.45, 0.4, 2.5, C(RB[(k * 2 + (a | 0)) % 6]), 13.5, {r:0.03}); });
  text("아이스크림 🍦", 28.55, 13.43, 9, "i", 3.6, D("#4E8FD0", "#A9CBEA"));
}
/* ---------- 계산대 · 쪽지 책상 · 카트 · 푸드코트 ---------- */
function cartGeo(M){ const g = D("#B9BEC4", "#5A5E62");
  M.add(new THREE.BoxGeometry(0.5, 0.03, 0.74), g, 0, 0.3, 0); [[-0.25, 0], [0.25, 0]].forEach(([x]) => M.add(new THREE.BoxGeometry(0.02, 0.3, 0.74), g, x, 0.46, 0)); [[-0.37], [0.37]].forEach(([z]) => M.add(new THREE.BoxGeometry(0.5, 0.3, 0.02), g, 0, 0.46, z));
  [[-0.2, -0.3], [0.2, -0.3], [-0.2, 0.3], [0.2, 0.3]].forEach(([x, z]) => { M.add(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 5), g, x, 0.16, z); M.add(new THREE.SphereGeometry(0.045, 8, 6), "#3A3D42", x, 0.045, z); });
  M.add(new THREE.CylinderGeometry(0.02, 0.02, 0.54, 8), "#E05A4A", 0, 0.66, -0.42, 0, 0, PI / 2); [[-0.24], [0.24]].forEach(([x]) => M.add(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 5), g, x, 0.62, -0.4, 0.5, 0, 0)); }
function buildFront(){
  const {B, C, ball, disc, post, text, gl, table, stool, Merge, wallArt, rod} = T;
  CHECK.forEach((i, k) => { B(i, 18.2, 0.8, 2.1, 17, WHITE, 0, {r:0.04}); B(i + 0.08, 18.5, 0.64, 1.3, 1, DARK, 17, {r:0.02}); B(i + 0.1, 18.22, 0.6, 0.24, 9, DARK, 17, {r:0.03}); B(i + 0.14, 18.24, 0.52, 0.03, 7, D("#9FE0D0", "#6FD0BC"), 18.5, {r:0.01, cls:"glow"});
    post(i + 0.72, 18.3, 0.02, 40, STEEL, 17, "s", 6); B(i + 0.52, 18.2, 0.4, 0.2, 9, k === 1 ? D("#62BCA8", "#8FE0CC") : D("#C9CDD2", "#5A5E62"), 57, {r:0.04, cls:k === 1 ? "glow" : "m"}); text(String(k + 1), i + 0.72, 18.41, 61.5, "i", 4.6, D("#FFFFFF", "#FFFFFF"));
    [[0.2, 19.0, "#F2C94C"], [0.45, 19.3, "#E8607F"], [0.25, 19.55, "#A9CBEA"]].forEach(([a, j, c]) => B(i + a, j, 0.22, 0.2, 5, C(c), 18, {r:0.03})); });
  // 쪽지 책상 (엄마 심부름)
  B(12.9, 22.5, 1.5, 0.6, 17, WOOD, 0, {r:0.04}); B(13.0, 23.0, 1.3, 0.05, 20, D("#FFFFFF", "#6A6660"), 17, {r:0.02}); text("📝 엄마 심부름 쪽지", 13.65, 22.99, 31, "-i", 2.6, D("#3A3632", "#E6DED2")); text("세 가지를 외워서 담아 와요", 13.65, 22.99, 23.5, "-i", 1.7, D("#8B5A3C", "#E9D2B0"));
  [[13.2, "#F6E39A"], [13.6, "#F4A7B9"], [14.0, "#A8DCC8"]].forEach(([i, c]) => B(i, 22.6, 0.26, 0.3, 0.6, C(c), 17, {r:0.01}));
  // 카트 줄 (세워 둔 것)
  for(let r = 0; r < 2; r++) for(let k = 0; k < 4; k++){ const g = new THREE.Group(); g.position.set(T.X(21.2 + r * 0.9), 0, T.Z(22.0 + k * 0.42)); K.root.add(g); const st = D("#B9BEC4", "#5A5E62");
    K.sm(K.rbox(0.5, 0.32, 0.72, 0), st, 0, 0.46, 0, g, "glass"); K.sm(K.cyl(0.02, 0.02, 0.54, 8), RED, 0, 0.66, -0.4, g, "s").rotation.z = PI / 2; [[-0.2, -0.3], [0.2, -0.3], [-0.2, 0.3], [0.2, 0.3]].forEach(([x, z]) => K.sm(K.cyl(0.012, 0.012, 0.3, 5), st, x, 0.15, z, g, "s")); }
  text("🛒 카트", 21.65, 21.55, 3, "f", 4, D("#3A8A78", "#72C4AE"));
  // 푸드코트
  B(27.0, 16.6, 6.6, 0.8, 17, WHITE, 0, {r:0.04}); B(27.0, 17.36, 6.6, 0.05, 10, RED, 5, {r:0.01}); [27.2, 33.4].forEach(i => post(i, 16.75, 0.04, 70, STEEL, 0, "s", 8)); B(27.0, 16.7, 6.6, 0.1, 18, D("#2A2A28", "#18181A"), 52, {r:0.03});
  wallArt(27.1, 33.5, 16.81, 53, 69, (c, w, h, dark) => { c.fillStyle = "#1E1E1C"; c.fillRect(0, 0, w, h); c.textBaseline = "middle"; c.textAlign = "center"; c.font = `800 ${h * 0.42}px ${K.FONT}`; [["🌭 핫도그", "#FFE08A"], ["🍕 피자", "#FF9A8A"], ["🍦 소프트콘", "#BFE3F2"]].forEach(([t, col], k) => { c.fillStyle = col; c.fillText(t, w * (0.18 + k * 0.32), h * 0.52); }); });
  text("푸드코트", 30.3, 17.42, 10, "i", 3.6, D("#FFFFFF", "#F2E6E0"));
  [[27.8, "#F2C94C"], [28.25, "#E05A4A"]].forEach(([i, c]) => post(i, 16.95, 0.05, 9, C(c), 17, "m", 8)); for(let k = 0; k < 4; k++) rod([29.3, 16.85 + k * 0.1, 19], [30.1, 16.85 + k * 0.1, 19], 0.035, D("#C9713A", "#6A3A1E"), "m", 6);
  disc(31.4, 17.0, 0.3, 17, 1.2, D("#F6D28A", "#7A683E"), "m", 16); [[-0.1, 0.05], [0.12, -0.08], [0.02, 0.14]].forEach(([a, b]) => disc(31.4 + a, 17.0 + b, 0.05, 18.2, 0.5, RED, "m", 8)); B(32.4, 16.75, 0.5, 0.45, 20, STEEL, 17, {r:0.05, cls:"s"});
  [[28.6, 19.6, "#F4A7B9"], [31.9, 20.6, "#A8DCC8"], [29.7, 22.5, "#F6E39A"]].forEach(([i, j, c]) => { table(i, j, 0.5); [[-0.75, 0], [0.75, 0], [0, 0.75]].forEach(([a, b]) => stool(i + a, j + b, c)); });
  gl(30.3, 17.0, 60, 40, "#FFD9A0", (tm, dk) => dk ? 0.5 : 0);
}
function buildDynamic(){
  const M = T.Merge(); cartGeo(M); W.cart = T.dynMesh(M.geo()); parkCart(); T.glowInit();
}
const parkCart = () => { if(W && W.cart){ W.cart.position.set(T.X(20.2), 0, T.Z(21.2)); W.cart.rotation.y = PI; } };
const LEN = (() => { let s = 0; const a = [0]; for(let k = 1; k < PATH.length; k++){ s += Math.hypot(PATH[k][0] - PATH[k - 1][0], PATH[k][1] - PATH[k - 1][1]); a.push(s); } return a; })();
function pathAt(u){ const d = Math.max(0, Math.min(1, u)) * LEN[LEN.length - 1]; let k = 1; while(k < LEN.length - 1 && LEN[k] < d) k++;
  const a = PATH[k - 1], b = PATH[k], f = (d - LEN[k - 1]) / Math.max(1e-6, LEN[k] - LEN[k - 1]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[0] - a[0], b[1] - a[1])]; }

export const MART = {
  name:"크레용마트",
  gate:GATE, spawnGate:SPAWN,
  seats:[[28.6, 19.6], [31.9, 20.6], [29.7, 22.5]].flatMap(([i, j]) => [{a:[i - 0.75, j], h:PI / 2, H:H(13.4), k:"mt_food"}, {a:[i + 0.75, j], h:-PI / 2, H:H(13.4), k:"mt_food"}, {a:[i, j + 0.75], h:PI, H:H(13.4), k:"mt_food"}]),
  sitLines:{mt_food:["마트 핫도그가 제일 맛있어 🌭", "피자 한 조각 더 먹고 싶다 🍕", "장 보고 먹는 간식이 최고지 😋", "소프트콘 빨리 안 먹으면 녹아! 🍦"]},
  use:[
    {at:[SAMPLE[0], SAMPLE[1] + 1.0], k:"sample", h:PI, r:0.7}, {at:[9.6, 3.5], k:"s2", h:PI, r:0.7}, {at:[27.5, 3.25], k:"s3", h:PI, r:0.7}, {at:[5.2, 15.05], k:"s4", h:PI, r:0.7}, {at:[24.9, 16.4], k:"s5", h:PI, r:0.7},
    {at:[21.55, 2.75], k:"crab", h:PI, r:0.85},
    {at:[29.8, 7.2], k:"toy", h:2.2, r:0.9},
    {at:[30.3, 18.2], k:"hotdog", h:PI, r:0.75},
    {at:[28.5, 14.2], k:"ice", h:PI, r:0.75},
    {at:[3.6, 6.3], k:"fruit", h:PI / 2, r:0.8},
    {at:[9.4, 19.2], k:"scan", h:-PI / 2, r:0.7},
    {at:[19.2, 21.0], k:"cart", h:PI, r:0.7},
    {at:[13.65, 21.8], k:"list", h:0, r:0.8}],
  npc:{msample:[SAMPLE[0], SAMPLE[1] - 0.75, 0], msample2:[9.6, 1.95, 0], mcash:[7.4, 19.2, PI / 2], mfood:[30.3, 16.1, 0]},
  /* 카트 썰매: u 0~1 → 유나 자리 [i, j, 보는 쪽], 카트도 같이 움직임 */
  cart:{ at(u){ const p = pathAt(u); if(W && W.cart){ W.cart.position.set(T.X(p[0]), 0, T.Z(p[1])); W.cart.rotation.y = p[2] + PI; } return p; }, park(){ parkCart(); } },
};

const def = {
  id:"mart",
  zones:{
    mt_fresh:{name:"신선 코너", color:"#72C4AE", rect:[EXT[0], EXT[1], 7.2, 15.6], label:[3.4, 15.6, "bottom"]},
    mt_aisle:{name:"진열대", color:"#E8A04A", rect:[7.2, 3.2, 24, 16], label:[15, 16, "bottom"]},
    mt_toy:{name:"장난감 나라", color:"#E8B5C8", rect:[24, 3.2, EXT[2], 14.4], label:[29, 14.4, "bottom"]},
    mt_food:{name:"푸드코트", color:"#E06A55", rect:[26.4, 16, EXT[2], EXT[3]], label:[30.4, EXT[3], "bottom"]},
    mt_check:{name:"계산대", color:"#3A8A78", rect:[EXT[0], 17.6, 15, EXT[3]], label:[8, EXT[3], "bottom"]}},
  outline:[[EXT[0], EXT[1]], [EXT[2], EXT[1]], [EXT[2], EXT[3]], [EXT[0], EXT[3]]],
  walk:[[EXT[0], EXT[1]], [EXT[2], EXT[1]], [EXT[2], 24.15], [EXT[0], 24.15]],
  ext:EXT,
  top:5.0,
  allPts:V => [V(EXT[0], 0, EXT[1]), V(EXT[2], 0, EXT[1]), V(EXT[2], 0, EXT[3]), V(EXT[0], 0, EXT[3]), V(EXT[0], 4.8, EXT[1]), V(EXT[2], 4.8, EXT[1])],
  lamps:[[5, 6, 4.4], [15, 10, 4.4], [28, 7, 4.4], [8, 19, 4.0], [30, 20, 4.0], [17, 21, 3.6]],
  glow:{color:0xFFF2D8, at:[17, 11, 3.6]},
  eggs:[],
  people:[],
  paintFloor(c, dark, KIT){ if(!K && KIT) K = KIT; paint(c, dark); },
  build(KIT){
    K = KIT; LG.length = 0; W = {recolor:[], glows:[], extraBoxes:[]}; T = kit(K, W, LG);
    const egg = (id, at, emo, lines) => ({id, at, emo, lines});
    def.eggs = [
      egg("mt_crab", [21.5, 1.0, 34], ["🦀", "💦"], ["꽃게가 집게를 흔든다 🦀", "으악 물 튀었어! 💦", "수조 유리에 코 대고 구경 중 👀"]),
      egg("mt_bear", [31.8, 5.6, 50], ["🧸", "💕"], ["우와 나보다 큰 곰돌이! 🧸", "안아 봐도 돼요? 포근하다 💕"]),
      egg("mt_balloon", [25.5, 6.2, 66], ["🎈", "✨"], ["풍선 하나만 가져가면 안 돼요? 🎈"]),
      egg("mt_melon", [5.2, 6.2, 30], ["🍉", "👂"], ["수박은 통통 두드려서 골라야 해 🍉", "줄무늬가 진한 게 맛있대!"]),
      egg("mt_milk", [28.6, 0.9, 50], ["🥛", "🐄"], ["우유는 날짜 제일 긴 걸로! 🥛", "엄마가 맨 뒤에서 꺼내라 했어 🤭"]),
      egg("mt_11", [16.65, 14.0, 44], ["🏷️", "😲"], ["1+1이다! 하나 사면 하나 더 🏷️", "엄마 이건 사야 돼~ 😲"]),
      egg("mt_robot", [29.4, 8.6, 30], ["🤖", "⚡"], ["삐리삐리~ 로봇 눈에 불 들어왔어 🤖"]),
      egg("mt_sign", [17, -0.1, 128], ["🛒", "💚"], ["크레용마트! 우리 가족 단골 마트 🛒", "토요일엔 여기서 장 보고 핫도그 먹지 🌭"]),
      egg("mt_pizza", [31.4, 17.0, 24], ["🍕", "🤤"], ["피자 치즈가 쭈욱~ 🍕"]),
      egg("mt_belt", [8.4, 19.1, 22], ["🧾", "➡️"], ["계산대 벨트가 스르륵 움직여 ➡️", "삑! 삑! 소리 재밌다"])];
    buildShell(); buildAisles(); buildBack(); buildToys(); buildFront(); buildDynamic();
    [[14.6, 23.3, "#F4A7B9"], [19.4, 23.3, "#A8DCC8"]].forEach(([i, j, c]) => T.planter(i, j, c));
    const RR = KIT.R; if(document.fonts && !document.fonts.check(`40px ${K.FONT}`)) document.fonts.load(`40px ${K.FONT}`).then(() => { if(RR && RR.atlas) RR.atlas.paint(!!RR.dark); }).catch(() => {});
  },
  init(KIT){ LG.forEach(g => g.dispose()); LG.length = 0; },
  tick(KIT, now, t, dt){ T.boxTick(KIT); T.glowTick(KIT.clock ? KIT.clock() : now); },
  theme(KIT, dark){ if(W && T) T.recolor(dark); },
};
export default def;
