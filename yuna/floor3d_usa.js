/* 미국 뉴욕 거리 3D (2026-12-01 감독님 "미국/일본도 여기서 가지 뭐") — tower3d_floor.js 층 정의, 유나 모드로만 감
   지도에서 "미국 뉴욕"을 누르면 비행기로 날아와 아래 가운데 노란 택시 승강장 앞에 섬. 승강장 (16, 21.9)에 닿으면 한국 타워 앞.
   칸 i 0~32 · j 0~22. 먼 쪽(−j)에 건물 (다이너 · 전광판 광장 · 브로드웨이 극장), 그 뒤로 고층 빌딩 숲.
   - 왼쪽 위: 자유의 여신상      - 가운데 위: 다이너 (햄버거 · 밀크셰이크)      - 오른쪽 위: 브로드웨이 극장 (빨간 카펫 무대)
   - 큰길: 노란 택시 · 소화전 · 김 나는 맨홀 · 프레첼 카트
   - 아래 왼쪽: 길거리 농구장 (USA.hoop.throw)      - 아래 오른쪽: 공원 한 켠 (색소폰 버스킹 · 벤치 · 다람쥐)
   움직이는 것: 농구공 · 전광판 불빛 · 맨홀 김 */
import { kit, paintKit, PI, rnd, D, H, THREE } from "./floor3d_kit.js";

const EXT = [-0.5, -0.5, 48.5, 31.5];   // 2026-12-01 감독님 "미국이 왜케 작아?" → 오른쪽(박물관·피자집·센트럴파크)과 아래(야구장)로 넓힘
const GATE = [16, 21.9], SPAWN = [16, 17.4, PI];
const HOOP = [1.7, 18.2], LINE = [6.6, 18.2];
const PLATE = [10, 29.9], MOUND = [10, 26.3], POND = {ci:38.6, cj:22.8, rx:4.4, ry:2.7}, TALK = [7.6, 6.0];
const LAMPS = [[8.6, 9.2], [15.8, 9.2], [23.4, 9.2], [30.4, 9.2], [12.0, 15.2], [20.2, 15.2], [37.0, 9.2], [44.6, 9.2], [31.6, 15.3], [41.0, 15.3], [21.2, 26.0], [33.0, 24.6], [44.4, 26.6]];

let K = null, W = null, T = null;
const LG = [];
const BRICK = D("#B5654A", "#5A3226"), BRICK2 = D("#8E4A38", "#46241C"), CREAM = D("#F6EFE0", "#5A554C"), RED = D("#D9463A", "#6E2620"), WHITE = D("#FFFFFF", "#8A847C"), STEEL = D("#C9CDD2", "#5A5E62"), DARK = D("#3A3D42", "#24262A"),
  YELLOW = D("#F5C518", "#8A6E10"), MINT = D("#8FCFB8", "#3E6A5C"), STONE = D("#D8D2C6", "#48443E"), GLASS = D("#CFEAF5", "#2A4050"), GREEN = D("#8CC478", "#34502E"), WOOD = D("#A9825A", "#55402C"), INK = "#2A2A28";

function paint(c, dark){
  const p = paintKit(c, dark, K), v = p.v;
  p.rect(EXT[0], EXT[1], EXT[2], EXT[3], v("#DCD8D0", "#42403C"));
  for(let i = 0; i < 49; i += 1.6) p.line(i, 4.6, i, 10.4, v("rgba(100,95,85,.14)", "rgba(0,0,0,.22)"), 0.02); for(let j = 4.6; j < 10.5; j += 1.6) p.line(EXT[0], j, EXT[2], j, v("rgba(100,95,85,.14)", "rgba(0,0,0,.22)"), 0.02);
  p.rect(EXT[0], 10.4, EXT[2], 14.2, v("#5E6166", "#2C2E32")); for(let i = 0; i < 49; i += 2.6) if(i + 1.3 < 14.4 || i > 17.9){ p.rect(i, 12.2, i + 1.3, 12.28, v("#F5C518", "#8A6E10")); p.rect(i, 12.34, i + 1.3, 12.42, v("#F5C518", "#8A6E10")); }   // 중앙선 (횡단보도에선 끊김)
  for(let k = 0; k < 7; k++) p.rect(14.2, 10.64 + k * 0.51, 17.9, 10.9 + k * 0.51, v("#FFFFFF", "#A8A8A8"));   // 횡단보도: 흰 줄은 차 다니는 방향(i)과 나란히, 건너는 방향(j)으로 띄엄띄엄 (2026-12-03 감독님 "미국 횡단보도도 돌아가있네")
  p.ell(26.4, 11.6, 0.42, 0.42, v("#4A4C50", "#222428")); p.ell(26.4, 11.6, 0.3, 0.3, v("#56585C", "#2A2C30"));
  p.rect(EXT[0], 14.2, EXT[2], EXT[3], v("#E4DFD6", "#46433E"));
  // 농구장
  p.rr(0.4, 14.9, 10.4, 21.6, 0.3, v("#C9713A", "#5E3620")); c.strokeStyle = v("#FFFFFF", "rgba(230,230,230,.6)"); c.lineWidth = 0.07; c.strokeRect(0.7, 15.2, 9.4, 6.1); c.strokeRect(0.7, 16.9, 3.9, 2.6); c.beginPath(); c.arc(4.6, 18.2, 1.3, -PI / 2, PI / 2); c.stroke(); c.beginPath(); c.arc(0.7, 18.2, 5.6, -1.0, 1.0); c.stroke();
  p.text("NYC", 7.6, 18.2, 12, v("rgba(255,255,255,.35)", "rgba(255,255,255,.15)"), 800, -PI / 2);
  // 공원
  p.rr(21.6, 14.9, 48.2, 31.2, 0.8, v("#CFE3B8", "#2F402A")); c.strokeStyle = v("#EFE6D2", "#544B3C"); c.lineWidth = 0.9; c.lineCap = "round"; c.beginPath(); c.moveTo(21.8, 17.6); c.quadraticCurveTo(26, 16.2, 32, 18.4); c.quadraticCurveTo(44, 16.6, 47.6, 20.4); c.stroke();
  c.beginPath(); c.moveTo(24.4, 31); c.quadraticCurveTo(27, 22, 32, 18.4); c.stroke(); c.beginPath(); c.moveTo(32.6, 26.6); c.quadraticCurveTo(38.6, 28.6, 45.6, 25.4); c.quadraticCurveTo(47.6, 23, 47.6, 20.4); c.stroke();
  p.ell(POND.ci, POND.cj, POND.rx + 0.14, POND.ry + 0.14, v("#C9C0B0", "#3E3A35")); { const g = c.createRadialGradient(POND.ci, POND.cj, 0.3, POND.ci, POND.cj, POND.rx); g.addColorStop(0, v("#8FC6E4", "#274860")); g.addColorStop(1, v("#B6DDEE", "#35566E")); c.fillStyle = g; c.beginPath(); c.ellipse(POND.ci, POND.cj, POND.rx, POND.ry, 0, 0, 7); c.fill(); }
  p.rr(27.0, 28.2, 29.6, 30.0, 0.1, v("#E86A6A", "#6E3030")); for(let k = 0; k < 3; k++) p.line(27.0, 28.65 + k * 0.45, 29.6, 28.65 + k * 0.45, v("#FFFFFF", "#A8A0A0"), 0.06);
  // 야구장
  p.rr(0.4, 22.6, 20.6, 31.2, 0.4, v("#B9D99A", "#2C4428")); c.fillStyle = v("#D9A36A", "#5E4428"); c.beginPath(); c.moveTo(PLATE[0], PLATE[1] + 0.5); c.lineTo(PLATE[0] + 4.2, PLATE[1] - 3.7); c.lineTo(PLATE[0], PLATE[1] - 7.4); c.lineTo(PLATE[0] - 4.2, PLATE[1] - 3.7); c.fill();
  c.fillStyle = v("#B9D99A", "#2C4428"); c.beginPath(); c.moveTo(PLATE[0], PLATE[1] - 1.2); c.lineTo(PLATE[0] + 2.6, PLATE[1] - 3.7); c.lineTo(PLATE[0], PLATE[1] - 6.2); c.lineTo(PLATE[0] - 2.6, PLATE[1] - 3.7); c.fill(); p.ell(MOUND[0], MOUND[1], 0.6, 0.6, v("#D9A36A", "#5E4428"));
  c.strokeStyle = v("#FFFFFF", "rgba(230,230,230,.6)"); c.lineWidth = 0.06; c.beginPath(); c.moveTo(PLATE[0], PLATE[1]); c.lineTo(PLATE[0] + 8.4, PLATE[1] - 7.4); c.moveTo(PLATE[0], PLATE[1]); c.lineTo(PLATE[0] - 8.4, PLATE[1] - 7.4); c.stroke();
  [[PLATE[0], PLATE[1]], [PLATE[0] + 3.5, PLATE[1] - 3.7], [PLATE[0], PLATE[1] - 7.0], [PLATE[0] - 3.5, PLATE[1] - 3.7]].forEach(([i, j]) => p.rr(i - 0.2, j - 0.2, i + 0.2, j + 0.2, 0.04, v("#FFFFFF", "#C8C8C8")));
  // 빨간 카펫 · 별
  p.rr(24.6, 4.5, 28.6, 8.6, 0.1, v("#C8323A", "#5E1C20")); for(let k = 0; k < 3; k++){ p.text("★", 25.4 + k * 1.2, 9.3, 9, v("#E8C36A", "#8A7430")); }
  p.rr(14.6, 20.4, 17.4, 22.4, 0.2, v("#F5C518", "#8A6E10")); p.text("TAXI ✈️", 16, 21.4, 5.6, v("#2A2A28", "#1C1C1A"));
  if(dark){ LAMPS.forEach(([i, j]) => p.glow(i, j, 2.2, "rgba(255,210,150,.2)")); p.glow(13.6, 5.6, 4, "rgba(255,110,130,.2)"); p.glow(26.6, 6.5, 4, "rgba(255,220,140,.25)"); p.glow(20, 6, 3.6, "rgba(150,200,255,.2)"); }
}
const windows = (cols, rows, lit) => (c, w, h, dark) => { c.clearRect(0, 0, w, h); const cw = w / cols, rh = h / rows; for(let r = 0; r < rows; r++) for(let k = 0; k < cols; k++){ const on = rnd(r * 31 + k * 7 + lit) > 0.45;
    c.fillStyle = dark ? (on ? "#FFE9A8" : "#1E2630") : (on ? "#BFD9EA" : "#8FA8BC"); c.fillRect(k * cw + cw * 0.2, r * rh + rh * 0.2, cw * 0.6, rh * 0.6); } };

function buildCity(){
  const {B, C, ball, disc, post, text, wallArt, rod, gl} = T;
  // 뒤 고층 빌딩 숲 (담 밖)
  [[-3, 5, 210, "#7E8CA0"], [2.4, 4.2, 300, "#93A0B2"], [7, 5, 250, "#6E7C90"], [18.6, 3.6, 330, "#8794A8"], [28.4, 4.6, 280, "#7A889C"], [33.2, 5, 220, "#93A0B2"], [38.6, 4.4, 250, "#7E8CA0"], [43.4, 5, 320, "#8794A8"], [48.8, 4.2, 230, "#93A0B2"]].forEach(([i, w, hgt, c], k) => { B(i, -7 - (k % 2) * 1.5, w, 3, hgt, D(c, "#232A34"), 0, {r:0.02}); wallArt(i + 0.2, i + w - 0.2, -4 - (k % 2) * 1.5, 20, hgt - 10, windows(Math.round(w * 1.6), Math.round(hgt / 18), k), "i", 12); });
  { const i = 13.4, j = -6.2; B(i, j, 3.4, 3, 300, D("#A8B2C0", "#2A323C"), 0, {r:0.02}); B(i + 0.5, j + 0.5, 2.4, 2, 50, D("#B8C2D0", "#323A46"), 300, {r:0.02}); B(i + 1.0, j + 1.0, 1.4, 1, 40, D("#C8D2E0", "#3A4250"), 350, {r:0.02}); post(i + 1.7, j + 1.5, 0.05, 70, STEEL, 390, "s", 6); wallArt(i + 0.2, i + 3.2, j + 3, 20, 290, windows(6, 16, 9), "i", 12); gl(i + 1.7, j + 1.5, 460, 30, "#FF6A5A", (tm, dk) => dk ? 0.5 + Math.sin(tm * 0.004) * 0.4 : 0); }
  // 자유의 여신상
  { const i = 3.6, j = 3.4, m = MINT; B(i - 1.3, j - 1.3, 2.6, 2.6, 8, STONE, 0, {r:0.05}); B(i - 0.8, j - 0.8, 1.6, 1.6, 40, D("#CFC6B4", "#46423A"), 8, {r:0.04}); B(i - 0.95, j - 0.95, 1.9, 1.9, 5, STONE, 48, {r:0.04});
    K.sm(K.cyl(0.3, 0.52, T.hz(64), 14), m, T.X(i), T.hz(53 + 32), T.Z(j), null, "m"); ball(i, j, 124, 0.26, m, "m", 12); for(let k = 0; k < 7; k++){ const a = -PI / 2 + (k - 3) * 0.38; rod([i + Math.cos(a) * 0.2, j, 130 + Math.sin(-a) * 6], [i + Math.cos(a) * 0.5, j + 0.02, 130 - Math.sin(a) * 15], 0.03, m, "m", 5); }
    rod([i + 0.28, j, 112], [i + 0.62, j, 150], 0.07, m, "m", 6); K.sm(K.cyl(0.1, 0.06, T.hz(8), 8), m, T.X(i + 0.63), T.hz(154), T.Z(j), null, "m"); const f = ball(i + 0.63, j, 163, 0.1, D("#F5C518", "#FFD84A"), "glow", 8); f.scale.y = 1.5; gl(i + 0.63, j, 163, 34, "#FFD060", (tm, dk) => dk ? 0.8 : 0.1);
    B(i - 0.5, j + 0.1, 0.28, 0.1, 13, m, 96, {r:0.02}); rod([i - 0.26, j, 110], [i - 0.38, j + 0.14, 100], 0.06, m, "m", 6); text("LIBERTY · 자유의 여신상", i, j + 0.82, 20, "i", 2.5, D("#5A5448", "#D8D0BC")); }
  // 다이너
  { const a = 9.6, b = 18.0; B(a, 0.4, b - a, 4.0, 46, D("#E6ECEF", "#3A4044"), 0, {r:0.06}); B(a - 0.1, 0.3, b - a + 0.2, 4.2, 5, RED, 46, {r:0.06}); B(a, 4.38, b - a, 0.06, 8, RED, 10, {r:0}); B(a, 4.38, b - a, 0.06, 3, STEEL, 20, {r:0, cls:"s"});
    wallArt(a + 0.4, b - 2.0, 4.42, 22, 40, (c, w, h, dark) => { c.fillStyle = dark ? "#FFE9B8" : "#DDF2FA"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8A9AA6"; c.lineWidth = 2; for(let k = 0; k <= 4; k++){ c.beginPath(); c.moveTo(w * k / 4, 0); c.lineTo(w * k / 4, h); c.stroke(); } c.fillStyle = "#D9463A"; for(let k = 0; k < 4; k++) c.fillRect(w * k / 4 + 6, h * 0.62, w / 4 - 12, h * 0.3); });
    B(b - 1.7, 4.4, 1.2, 0.05, 38, D("#B9463A", "#5E2620"), 0, {r:0.02}); disc(b - 1.1, 4.47, 0.2, 22, 0.1, GLASS, "glass", 12).rotation.x = PI / 2;
    B((a + b) / 2 - 2.2, 0.9, 4.4, 0.16, 16, D("#2A2A28", "#18181A"), 52, {r:0.04}); text("DINER", (a + b) / 2, 1.08, 60, "i", 12, D("#FF6A7A", "#FF8A9A")); gl((a + b) / 2, 1.2, 60, 70, "#FF6A8A", (tm, dk) => dk ? 0.5 + Math.sin(tm * 0.002) * 0.08 : 0);
    text("BURGERS · SHAKES · 햄버거 · 밀크셰이크", (a + b) / 2, 4.46, 14, "i", 2.5, D("#FFFFFF", "#F2E6E0"));
    // 바깥 자리
    [[11.2, 6.2], [14.2, 6.2]].forEach(([i, j]) => { T.table(i, j, 0.5, D("#FFFFFF", "#6A665E")); [[-0.75, 0], [0.75, 0]].forEach(([d]) => T.stool(i + d, j, "#D9463A")); disc(i - 0.12, j, 0.16, 21.6, 1, C("#F4E6CE"), "m", 10); ball(i - 0.12, j, 24.6, 0.1, C("#C98A4A"), "m", 8).scale.y = 0.7; post(i + 0.18, j - 0.05, 0.05, 7, C("#F9C3D6"), 21.6, "m", 8); }); }
  // 전광판 광장 (타임스스퀘어)
  { const a = 18.8, b = 22.8; B(a, 0.4, b - a, 3.4, 150, D("#4A5260", "#1E222A"), 0, {r:0.03});
    [[98, 146, (c, w, h) => { c.fillStyle = "#E8A04A"; c.fillRect(0, 0, w, h); c.fillStyle = "#FFFFFF"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${h * 0.34}px ${K.FONT}`; c.fillText("CREYONG FARM", w / 2, h * 0.36); c.font = `800 ${h * 0.2}px ${K.FONT}`; c.fillText("🎬 크레용팜 NOW ON", w / 2, h * 0.72); }],
      [56, 94, (c, w, h) => { c.fillStyle = "#FF8FB8"; c.fillRect(0, 0, w, h); const fx = w * 0.2, fy = h * 0.55, r = h * 0.26; c.fillStyle = "#3A261C"; [-1, 1].forEach(s => { c.beginPath(); c.arc(fx + s * r * 1.1, fy - r * 0.2, r * 0.42, 0, 7); c.fill(); }); c.beginPath(); c.arc(fx, fy - r * 0.15, r * 1.05, PI, 0); c.fill(); c.fillStyle = "#F6D7C2"; c.beginPath(); c.arc(fx, fy, r, 0, 7); c.fill();
        c.fillStyle = "#2A2A28"; [-1, 1].forEach(s => { c.beginPath(); c.arc(fx + s * r * 0.36, fy - r * 0.05, r * 0.1, 0, 7); c.fill(); }); c.strokeStyle = "#2A2A28"; c.lineWidth = 1.2; c.beginPath(); c.arc(fx, fy + r * 0.2, r * 0.32, 0.2, PI - 0.2); c.stroke();
        c.fillStyle = "#FFFFFF"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${h * 0.26}px ${K.FONT}`; c.fillText("유나의 모험", w * 0.64, h * 0.36); c.font = `800 ${h * 0.18}px ${K.FONT}`; c.fillText("★ 절찬 상영 중 ★", w * 0.64, h * 0.7); }],
      [22, 52, (c, w, h) => { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, w, h); c.fillStyle = "#2A2A28"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${h * 0.5}px ${K.FONT}`; c.fillText("I ❤️ 떡볶이", w / 2, h * 0.52); }]].forEach(([z0, z1, draw]) => { B(a + 0.1, 3.8, b - a - 0.2, 0.06, z1 - z0, DARK, z0, {r:0.01}); wallArt(a + 0.2, b - 0.2, 3.87, z0 + 1.5, z1 - 1.5, draw, "i", 26); });
    gl((a + b) / 2, 4.2, 120, 90, "#FFD9A0", (tm, dk) => dk ? 0.35 + Math.sin(tm * 0.0015) * 0.08 : 0); gl((a + b) / 2, 4.2, 74, 80, "#FF9AC0", (tm, dk) => dk ? 0.35 + Math.sin(tm * 0.0021 + 2) * 0.08 : 0); }
  // 브로드웨이 극장
  { const a = 23.6, b = 31.6; B(a, 0.4, b - a, 4.0, 70, BRICK, 0, {r:0.03}); B(a - 0.1, 0.3, b - a + 0.2, 4.2, 5, BRICK2, 70, {r:0.03}); B(25.2, 4.38, 2.8, 0.06, 40, D("#3A1E1E", "#1E1010"), 0, {r:0.02}); B(25.3, 4.42, 1.25, 0.04, 36, D("#7A2A2A", "#3A1414"), 0, {r:0.01}); B(26.65, 4.42, 1.25, 0.04, 36, D("#7A2A2A", "#3A1414"), 0, {r:0.01});
    B(24.4, 4.4, 4.4, 1.3, 5, D("#2A2A28", "#18181A"), 46, {r:0.03}); B(24.4, 5.66, 4.4, 0.06, 13, WHITE, 49, {r:0.02}); text("BROADWAY", 26.6, 5.74, 57.5, "i", 4.2, D("#D9463A", "#B5483A")); text("오늘의 공연 · 유나의 모험", 26.6, 5.74, 51.5, "i", 2.3, D("#2A2A28", "#1C1C1A"));
    for(let k = 0; k < 12; k++){ ball(24.55 + k * 0.375, 5.72, 47.2, 0.05, D("#FFF4C2", "#FFE08A"), "glow", 6); gl(24.55 + k * 0.375, 5.76, 47.2, 7, "#FFE08A", (tm, dk) => (dk ? 0.9 : 0.25) * (Math.sin(tm * 0.006 + k * 1.3) > 0 ? 1 : 0.35)); }
    [[24.5, 5.6], [28.7, 5.6]].forEach(([i, j]) => post(i, j, 0.04, 46, STEEL, 0, "s", 8)); [24.9, 28.3].forEach(i => { for(let k = 0; k < 4; k++){ post(i, 5.2 + k * 1.0, 0.03, 14, D("#E8C36A", "#8A7430"), 0, "s", 6); ball(i, 5.2 + k * 1.0, 15, 0.05, D("#E8C36A", "#8A7430"), "s", 6); } rod([i, 5.2, 13], [i, 8.2, 13], 0.02, D("#C8323A", "#5E1C20"), "m", 5); });
    wallArt(29.2, 31.2, 4.42, 10, 44, (c, w, h) => { c.fillStyle = "#F6EFE0"; c.fillRect(0, 0, w, h); c.fillStyle = "#E8607F"; c.fillRect(4, 4, w - 8, h * 0.6); c.fillStyle = "#FFFFFF"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${h * 0.2}px ${K.FONT}`; c.fillText("🎭", w / 2, h * 0.32); c.fillStyle = "#2A2A28"; c.font = `800 ${h * 0.12}px ${K.FONT}`; c.fillText("MUSICAL", w / 2, h * 0.78); });
    gl(26.6, 6.8, 30, 60, "#FFE9B8", (tm, dk) => dk ? 0.45 : 0.08); }
}
function buildStreet(){
  const {B, C, ball, disc, post, text, rod, quad, gl, lamp, tree, wallArt} = T;
  LAMPS.forEach(([i, j]) => lamp(i, j, 66, "#FFD9A0", D("#2E4038", "#55665E")));
  // 노란 택시 둘 (서 있는 차)
  [[6.0, 11.3, 0], [21.0, 13.3, 1]].forEach(([i, j, k]) => { B(i, j - 0.45, 2.3, 0.9, 9, YELLOW, 4, {r:0.12}); B(i + 0.5, j - 0.4, 1.2, 0.8, 8, YELLOW, 13, {r:0.12}); B(i + 0.56, j - 0.41, 1.08, 0.82, 5.5, D("#BFE3F2", "#24384A"), 14.5, {r:0.06, cls:"glass"}); B(i + 0.85, j - 0.12, 0.5, 0.24, 3, WHITE, 21, {r:0.03}); text("TAXI", i + 1.1, j + 0.13, 22.5, "i", 1.7, INK);
    [[0.45, -0.45], [1.85, -0.45], [0.45, 0.45], [1.85, 0.45]].forEach(([a, b]) => { const o = K.sm(K.cyl(0.19, 0.19, 0.12, 12), DARK, T.X(i + a), 0.19, T.Z(j + b * 0.93), null, "s"); o.rotation.x = PI / 2; }); for(let q = 0; q < 6; q++) B(i + 0.2 + q * 0.33, j + 0.44, 0.16, 0.02, 2.4, q % 2 ? DARK : YELLOW, 7, {r:0});
    [[-0.3, 0.3]].forEach(() => { ball(i + (k ? 0.03 : 2.27), j - 0.28, 9, 0.06, D("#FFF4C2", "#FFE9A8"), "glow", 6); ball(i + (k ? 0.03 : 2.27), j + 0.28, 9, 0.06, D("#FFF4C2", "#FFE9A8"), "glow", 6); }); });
  // 소화전 · 우체통 · 신호등 · 맨홀 김
  { const i = 9.6, j = 9.7; post(i, j, 0.11, 13, RED, 0, "m", 10); ball(i, j, 14, 0.11, RED, "m", 8); [-1, 1].forEach(s => { const o = K.sm(K.cyl(0.05, 0.05, 0.1, 8), RED, T.X(i + s * 0.13), T.hz(9), T.Z(j), null, "m"); o.rotation.z = PI / 2; }); disc(i, j, 0.14, 0, 1.5, RED, "m", 10); }
  { const i = 19.2, j = 9.7; B(i - 0.26, j - 0.22, 0.52, 0.44, 26, D("#2F4A9E", "#1C2C5E"), 5, {r:0.1}); [[-0.2, -0.16], [0.2, -0.16], [-0.2, 0.16], [0.2, 0.16]].forEach(([a, b]) => post(i + a, j + b, 0.025, 5, D("#2F4A9E", "#1C2C5E"), 0, "m", 5)); text("MAIL", i, j + 0.23, 20, "i", 2.2, D("#FFFFFF", "#D6DEF2")); }
  { const i = 13.6, j = 9.9; post(i, j, 0.05, 78, D("#2E4038", "#55665E"), 0, "m", 8); B(i - 0.16, j - 0.14, 0.32, 0.28, 26, YELLOW, 64, {r:0.04}); [["#E05A4A", 84], ["#F5C518", 76.5], ["#62BCA8", 69]].forEach(([c, z]) => ball(i, j + 0.13, z, 0.07, C(c), "glow", 8)); B(i - 0.5, j - 0.03, 1.0, 0.04, 6, D("#3F9E7A", "#245E48"), 92, {r:0.01}); text("BROADWAY", i, j + 0.02, 95, "i", 2.0, D("#FFFFFF", "#F2F2F2")); }
  [0, 1, 2].forEach(k => gl(26.4 + (k - 1) * 0.12, 11.6, 10 + k * 13, 16 + k * 5, "#FFFFFF", tm => Math.max(0, 0.13 + Math.sin(tm * 0.0014 + k * 2) * 0.09)));
  // 프레첼 · 핫도그 카트
  { const i = 21.6, j = 8.4; B(i - 0.8, j - 0.4, 1.6, 0.8, 15, STEEL, 5, {r:0.04, cls:"s"}); [[-0.6], [0.6]].forEach(([a]) => { const o = K.sm(K.cyl(0.22, 0.22, 0.06, 14), DARK, T.X(i + a), 0.22, T.Z(j + 0.42), null, "s"); o.rotation.x = PI / 2; }); post(i, j, 0.03, 52, STEEL, 20, "s", 6);
    const u = T.myGeo(new THREE.ConeGeometry(1.25, 0.42, 8, 1, true)); [YELLOW, D("#2F4A9E", "#1C2C5E")].forEach((c, q) => { const o = K.sm(u, c, T.X(i), T.hz(72) + 0.21, T.Z(j), null, "m"); o.rotation.y = q * PI / 8; if(q) o.scale.set(1.002, 0.999, 1.002); });
    for(let k = 0; k < 4; k++){ const o = K.sm(new THREE.TorusGeometry(0.09, 0.03, 6, 12), D("#C98A4A", "#5E3E20"), T.X(i - 0.55 + k * 0.3), T.hz(22.5), T.Z(j + 0.05), null, "m"); o.rotation.x = PI / 2; } B(i + 0.3, j - 0.25, 0.4, 0.5, 5, DARK, 20, {r:0.03}); text("PRETZEL · HOT DOG", i, j + 0.42, 13, "i", 2.2, D("#2A2A28", "#E6E6E6")); }
  // 길거리 농구장: 골대 (림이 +i 쪽을 봄) · 철망
  { const [i, j] = HOOP; post(i - 0.9, j, 0.07, 96, DARK, 0, "m", 8); rod([i - 0.9, j, 92], [i - 0.35, j, 84], 0.04, DARK, "m", 6); B(i - 0.42, j - 0.75, 0.07, 1.5, 30, WHITE, 68, {r:0.02}); B(i - 0.34, j - 0.3, 0.02, 0.6, 12, D("#E05A4A", "#7A2E26"), 72, {r:0});
    const r = K.sm(new THREE.TorusGeometry(0.3, 0.025, 6, 18), D("#F28A4A", "#8A4E2A"), T.X(i), T.hz(74), T.Z(j), null, "s"); r.rotation.x = PI / 2; const net = T.myGeo(new THREE.CylinderGeometry(0.29, 0.18, 0.36, 10, 1, true)); K.sm(net, D("#FFFFFF", "#9A9A9A"), T.X(i), T.hz(74) - 0.19, T.Z(j), null, "glass"); }
  [[0.3, 14.8, 10.2], [0.3, 21.7, 10.2]].forEach(([a, j, w]) => { for(let i = a; i <= a + w; i += 2.04) post(i, j, 0.03, 52, DARK, 0, "s", 6); [50, 26, 3].forEach(z => rod([a, j, z], [a + w, j, z], 0.012, DARK, "s", 4));
    wallArt(a, a + w, j, 3, 50, (c, w2, h) => { c.clearRect(0, 0, w2, h); c.strokeStyle = "rgba(60,64,70,.5)"; c.lineWidth = 0.9; const s = 6.5; c.beginPath(); for(let x = -h; x < w2 + h; x += s){ c.moveTo(x, 0); c.lineTo(x + h, h); c.moveTo(x + h, 0); c.lineTo(x, h); } c.stroke(); }, j < 20 ? "i" : "-i"); });
  K.sm(K.cyl(0.24, 0.2, T.hz(14), 12), D("#8A8F96", "#44484C"), T.X(8.9), T.hz(7), T.Z(15.6), null, "m"); for(let k = 0; k < 3; k++) ball(8.9 + (k - 1) * 0.11, 15.6, 16 + (k % 2) * 3, 0.13, D("#E8823A", "#7A441E"), "m", 10);
  // 공원: 나무 · 벤치 · 다람쥐 · 버스킹 모자
  [[23.0, 16.2, 1.1], [31.0, 16.4, 1.0], [30.6, 21.0, 1.15], [22.4, 21.2, 0.95]].forEach(([i, j, s]) => tree(i, j, s));
  [[26.6, 20.4]].forEach(([i, j]) => { B(i - 0.8, j - 0.2, 1.6, 0.4, 2, WOOD, 11, {r:0.02}); B(i - 0.8, j + 0.16, 1.6, 0.06, 12, WOOD, 13, {r:0.02}); [[-0.7], [0.6]].forEach(([a]) => B(i + a, j - 0.18, 0.1, 0.36, 11, D("#2E4038", "#55665E"), 0, {r:0.01})); });
  { const i = 30.2, j = 18.6, c = D("#B5764A", "#5A3A24"); const b = ball(i, j, 5, 0.12, c, "m", 8); b.scale.set(1.3, 1, 0.9); ball(i + 0.14, j, 9, 0.08, c, "m", 8); const t2 = ball(i - 0.18, j, 10, 0.1, c, "m", 8); t2.scale.set(0.7, 1.6, 0.7); ball(i + 0.2, j + 0.03, 9.6, 0.015, INK, "s", 5); }
  disc(25.2, 17.0, 0.2, 0, 1.2, DARK, "m", 12); disc(25.2, 17.0, 0.13, 1.2, 4, DARK, "m", 12); [[-0.05, 0.02], [0.06, -0.03]].forEach(([a, b]) => disc(25.2 + a, 17.0 + b, 0.03, 5.2, 0.3, D("#E8C36A", "#8A7430"), "s", 8));
  // 택시 승강장 표지 · 낮은 담
  post(17.5, 21.3, 0.04, 60, D("#2E4038", "#55665E"), 0, "m", 8); B(16.9, 21.27, 1.2, 0.06, 13, YELLOW, 47, {r:0.02}); text("✈️ 공항 · 한국 가는 택시", 17.5, 21.25, 53.5, "-i", 2.2, INK); text("TAXI STAND", 17.5, 21.35, 53.5, "i", 2.6, INK);
  B(EXT[0], 31.2, EXT[2] - EXT[0], 0.14, 12, STONE, 0, {r:0.03}); [EXT[0], EXT[2] - 0.14].forEach(i => B(i, 4.4, 0.14, 26.9, 14, STONE, 0, {r:0.03}));
  [[0.9, 9.6, "#F4A7B9"], [31.4, 9.7, "#F6E39A"], [12.4, 21.0, "#A8DCC8"], [19.6, 21.0, "#F4A7B9"]].forEach(([i, j, c]) => T.planter(i, j, c));
}
function buildBig(){   // 넓힌 부분: 영어 회화 코너 · 박물관 · 피자집 · 스쿨버스 · 센트럴파크 연못 · 야구장
  const {B, C, ball, disc, post, text, rod, quad, gl, tree, wallArt, block} = T;
  // 영어 회화 코너
  B(TALK[0] - 0.7, TALK[1] - 0.25, 1.4, 0.5, 17, D("#2F4A9E", "#1C2C5E"), 0, {r:0.04}); [TALK[0] - 0.75, TALK[0] + 0.75].forEach(i => post(i, TALK[1] - 0.3, 0.03, 56, STEEL, 0, "s", 6)); B(TALK[0] - 0.85, TALK[1] - 0.33, 1.7, 0.06, 17, WHITE, 40, {r:0.02});
  text("ENGLISH TALK", TALK[0], TALK[1] - 0.26, 51.5, "i", 3.0, D("#D9463A", "#B5483A")); text("영어로 말해 봐요 🗣️", TALK[0], TALK[1] - 0.26, 44.5, "i", 2.2, D("#2F4A9E", "#8FA6E8")); text("HELLO!", TALK[0], TALK[1] + 0.27, 9, "i", 3.2, D("#FFFFFF", "#D6DEF2"));
  // 박물관
  { const a = 33.0, b = 40.4, cc = D("#EDE6D6", "#4A463E"); B(a, 0.4, b - a, 3.6, 78, cc, 0, {r:0.03}); B(a - 0.3, 4.0, b - a + 0.6, 1.0, 4, STONE, 0, {r:0.02}); B(a - 0.1, 4.0, b - a + 0.2, 0.62, 4, STONE, 4, {r:0.02});
    for(let k = 0; k < 6; k++){ post(a + 0.6 + k * 1.24, 4.3, 0.16, 58, D("#F6F0E4", "#5A554C"), 8, "m", 12); B(a + 0.38 + k * 1.24, 4.08, 0.44, 0.44, 3, STONE, 66, {r:0.02}); }
    B(a - 0.2, 3.95, b - a + 0.4, 0.75, 7, STONE, 69, {r:0.02}); quad([a - 0.2, 4.72, 76], [b + 0.2, 4.72, 76], [(a + b) / 2 + 0.02, 4.72, 100], [(a + b) / 2 - 0.02, 4.72, 100], cc);
    text("MUSEUM", (a + b) / 2, 4.71, 72.5, "i", 4.6, D("#5A5448", "#D8D0BC")); text("자연사 박물관", (a + b) / 2, 4.74, 84, "i", 3.4, D("#5A5448", "#D8D0BC"));
    wallArt(35.6, 37.8, 4.02, 14, 60, (c, w, h, dark) => { c.fillStyle = dark ? "#1E3448" : "#2F6E8C"; c.fillRect(0, 0, w, h); c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${h * 0.4}px ${K.FONT}`; c.fillText("🦖", w / 2, h * 0.4); c.fillStyle = "#FFFFFF"; c.font = `800 ${h * 0.12}px ${K.FONT}`; c.fillText("DINOSAURS", w / 2, h * 0.76); c.font = `800 ${h * 0.09}px ${K.FONT}`; c.fillText("공룡 특별전", w / 2, h * 0.9); }); }
  // 피자집
  { const a = 41.2, b = 47.8; B(a, 0.4, b - a, 4.0, 58, BRICK2, 0, {r:0.03}); [["#3F9E7A", 0], ["#FFFFFF", 1], ["#D9463A", 2]].forEach(([c, k]) => quad([a - 0.2 + k * 2.33, 4.4, 54], [a - 0.2 + (k + 1) * 2.33, 4.4, 54], [a - 0.2 + (k + 1) * 2.33, 5.5, 45], [a - 0.2 + k * 2.33, 5.5, 45], C(c)));
    B(a + 0.6, 4.4, 3.6, 0.6, 17, WOOD, 0, {r:0.03}); wallArt(a + 0.7, a + 4.1, 4.42, 19, 40, (c, w, h, dark) => { c.fillStyle = dark ? "#FFE2A8" : "#FFF2D8"; c.fillRect(0, 0, w, h); c.fillStyle = "#3A2A20"; c.fillRect(0, h * 0.7, w, h * 0.3); });
    [[a + 1.3, 0.3], [a + 2.5, 0.26], [a + 3.5, 0.22]].forEach(([i, r]) => { disc(i, 4.72, r, 17, 1.2, D("#F2C46A", "#7A6238"), "m", 16); disc(i, 4.72, r * 0.82, 18.2, 0.5, D("#E8503A", "#7A2A1E"), "m", 14); [[-0.08, 0.04], [0.09, -0.05], [0, 0.1]].forEach(([p, q]) => disc(i + p, 4.72 + q, 0.035, 18.7, 0.4, D("#B5332A", "#5E1C16"), "m", 6)); });
    B(a + 4.7, 4.4, 1.3, 0.05, 40, D("#3A2A20", "#1E1610"), 0, {r:0.02}); B((a + b) / 2 - 2.2, 4.38, 4.4, 0.08, 12, D("#2A2A28", "#18181A"), 58, {r:0.03}); text("NY PIZZA 🍕", (a + b) / 2, 4.47, 64, "i", 5.2, D("#FFE08A", "#FFD060")); gl((a + b) / 2, 4.8, 64, 50, "#FFB060", (tm, dk) => dk ? 0.5 : 0); }
  // 노란 스쿨버스 (길가에 서 있음)
  { const i = 34.0, j = 13.3; B(i, j - 0.55, 5.4, 1.1, 30, YELLOW, 6, {r:0.1}); B(i + 5.3, j - 0.5, 0.9, 1.0, 15, YELLOW, 6, {r:0.1}); B(i + 0.3, j + 0.54, 4.8, 0.03, 10, D("#BFE3F2", "#24384A"), 22, {r:0, cls:"glass"}); for(let k = 1; k < 6; k++) B(i + 0.3 + k * 0.8, j + 0.545, 0.05, 0.03, 10, YELLOW, 22, {r:0});
    [13, 17].forEach(z => B(i, j + 0.545, 5.4, 0.02, 1.6, DARK, z, {r:0})); text("SCHOOL BUS", i + 2.7, j + 0.57, 33, "i", 2.6, INK); [[0.9], [4.3], [5.7]].forEach(([a]) => { const o = K.sm(K.cyl(0.26, 0.26, 0.14, 12), DARK, T.X(i + a), 0.26, T.Z(j + 0.5), null, "s"); o.rotation.x = PI / 2; });
    disc(i + 5.9, j + 0.62, 0.16, 26, 0.3, RED, "m", 8).rotation.x = PI / 2; ball(i + 6.18, j + 0.3, 13, 0.07, D("#FFF4C2", "#FFE9A8"), "glow", 6); }
  // 센트럴파크: 연못 · 분수 · 오리 · 나룻배 · 나무 · 벤치 · 바위
  for(let k = 0; k < 30; k++){ const a = k / 30 * PI * 2 + rnd(k) * 0.1, r = 0.14 + rnd(k + 5) * 0.1; const o = ball(POND.ci + Math.cos(a) * (POND.rx + 0.1), POND.cj + Math.sin(a) * (POND.ry + 0.1), r * 14, r, k % 3 ? STONE : D("#B9B1A3", "#403C37"), "m", 8); o.scale.y = 0.6; }
  disc(POND.ci, POND.cj, 0.8, 0, 8, STONE, "m", 18); disc(POND.ci, POND.cj, 0.68, 8, 0.6, D("#9CD6F2", "#2E5672"), "glass", 18); post(POND.ci, POND.cj, 0.1, 20, STONE, 8, "m", 10); disc(POND.ci, POND.cj, 0.36, 28, 2.5, STONE, "m", 14);
  [0, 1, 2].forEach(k => gl(POND.ci, POND.cj, 34 + k * 9, 16 - k * 3, "#DFF4FF", tm => 0.3 + Math.sin(tm * 0.004 + k * 1.4) * 0.15));
  [[36.4, 23.6], [36.9, 23.9], [40.8, 21.6]].forEach(([i, j], k) => { const o = ball(i, j, 3.5, 0.14, k === 2 ? D("#FFFFFF", "#9A948C") : D("#FFE58A", "#7A6E40"), "m", 8); o.scale.set(1.3, 0.9, 0.9); ball(i + 0.13, j, 7, 0.07, k === 2 ? D("#FFFFFF", "#9A948C") : D("#FFE58A", "#7A6E40"), "m", 6); });
  { const o = ball(41.4, 23.9, 3, 0.5, D("#A9825A", "#55402C"), "m", 12); o.scale.set(1.6, 0.4, 0.75); rod([41.0, 23.5, 8], [42.0, 24.5, 4], 0.02, WOOD, "m", 5); }
  block(POND.ci - POND.rx * 0.92, POND.cj - POND.ry * 0.5, POND.ci + POND.rx * 0.92, POND.cj + POND.ry * 0.5, 0.5); block(POND.ci - POND.rx * 0.62, POND.cj - POND.ry * 0.88, POND.ci + POND.rx * 0.62, POND.cj + POND.ry * 0.88, 0.5);
  [[34.2, 16.6, 1.1], [41.6, 16.4, 1.0], [46.8, 17.6, 1.15], [47.2, 23.4, 1.0], [46.2, 29.0, 1.15], [40.2, 29.6, 1.0], [33.6, 29.2, 1.1], [26.0, 25.2, 1.0], [22.8, 29.6, 1.05], [32.8, 20.4, 0.95]].forEach(([i, j, s]) => tree(i, j, s));
  [[36.6, 26.9], [44.2, 20.0]].forEach(([i, j]) => { B(i - 0.8, j - 0.2, 1.6, 0.4, 2, WOOD, 11, {r:0.02}); B(i - 0.8, j + 0.16, 1.6, 0.06, 12, WOOD, 13, {r:0.02}); [[-0.7], [0.6]].forEach(([a]) => B(i + a, j - 0.18, 0.1, 0.36, 11, D("#2E4038", "#55665E"), 0, {r:0.01})); });
  { const o = ball(30.6, 25.6, 9, 0.9, D("#A8A8A0", "#44443E"), "m", 10); o.scale.set(1.3, 0.55, 1); } B(27.9, 28.7, 0.5, 0.4, 9, D("#C99B6B", "#66503A"), 0, {r:0.06});
  // 야구장: 뒷그물 · 피칭 머신 · 방망이 통 · 더그아웃 벤치 · 점수판
  [7.0, 10.0, 13.0].forEach(i => post(i, 30.95, 0.04, 70, DARK, 0, "s", 6)); [68, 36, 3].forEach(z => rod([7.0, 30.95, z], [13.0, 30.95, z], 0.014, DARK, "s", 4));
  wallArt(7.0, 13.0, 30.95, 3, 68, (c, w2, h) => { c.clearRect(0, 0, w2, h); c.strokeStyle = "rgba(60,64,70,.5)"; c.lineWidth = 0.9; const st = 6.5; c.beginPath(); for(let x = -h; x < w2 + h; x += st){ c.moveTo(x, 0); c.lineTo(x + h, h); c.moveTo(x + h, 0); c.lineTo(x, h); } c.stroke(); }, "-i");
  B(MOUND[0] - 0.25, MOUND[1] - 0.6, 0.5, 0.5, 20, D("#4E8FD0", "#2A4E78"), 0, {r:0.06}); rod([MOUND[0], MOUND[1] - 0.2, 22], [MOUND[0], MOUND[1] + 0.25, 26], 0.07, DARK, "s", 8);
  K.sm(K.cyl(0.16, 0.13, T.hz(16), 10), D("#8A8F96", "#44484C"), T.X(11.6), T.hz(8), T.Z(30.2), null, "m"); [0, 1, 2].forEach(k => rod([11.6 + (k - 1) * 0.05, 30.2, 4], [11.6 + (k - 1) * 0.16, 30.25, 34], 0.025, k % 2 ? D("#C99B6B", "#66503A") : D("#E8503A", "#7A2A1E"), "m", 6));
  B(15.0, 29.2, 3.2, 0.4, 2, WOOD, 11, {r:0.02}); [15.1, 18.0].forEach(i => B(i, 29.22, 0.1, 0.36, 11, DARK, 0, {r:0.01}));
  [1.6, 5.0].forEach(i => post(i, 23.3, 0.05, 60, DARK, 0, "m", 8)); B(1.3, 23.2, 4.0, 0.14, 22, D("#1E3A2C", "#12241C"), 44, {r:0.03}); text("LITTLE LEAGUE ⚾", 3.3, 23.35, 59, "i", 3.0, D("#FFFFFF", "#D8E8DC")); text("HOME 3 : 2 GUEST", 3.3, 23.35, 50, "i", 2.6, D("#FFE08A", "#C9B060"));
}
function buildDynamic(){
  const {Merge} = T;
  W.balls = T.Shots(5, () => { const M = Merge(); M.add(new THREE.SphereGeometry(0.15, 14, 10), D("#E8823A", "#7A441E")); M.add(new THREE.TorusGeometry(0.151, 0.008, 4, 20), "#3A2A20"); M.add(new THREE.TorusGeometry(0.151, 0.008, 4, 20), "#3A2A20", 0, 0, 0, 0, PI / 2, 0); return M.geo(); },
    {rest:(m, ok, A) => { A.vy = 0; }, after:(m, A, sec) => { const g = 0.15; if(sec > 1.5){ m.visible = false; A.on = false; return; } if(A.ok){ m.position.y = Math.max(g, T.hz(74) - sec * sec * 5 + 0); if(m.position.y <= g + 0.001){ m.position.x += 0.004; } } else { m.position.y = Math.max(g, m.position.y - sec * 0.12); m.position.x += 0.02 * Math.max(0, 1 - sec); m.position.z += (A.side || 0.02) * Math.max(0, 1 - sec); } }});
  W.bb = T.Shots(5, () => { const M = Merge(); M.add(new THREE.SphereGeometry(0.08, 12, 8), D("#FFFFFF", "#B8B8B8")); M.add(new THREE.TorusGeometry(0.081, 0.006, 4, 16), "#D9463A", 0, 0, 0, 0.5, 0, 0); return M.geo(); }, {after:(m, A, sec) => { if(sec > 1.6){ m.visible = false; A.on = false; } }});
  T.glowInit();
}
function animate(tm){ if(!W || !W.gm) return; W.balls.tick(tm); W.bb.tick(tm); T.glowTick(tm); }

export const USA = {
  name:"미국 뉴욕",
  gate:GATE, spawnGate:SPAWN,
  seats:[...[[11.2, 6.2], [14.2, 6.2]].flatMap(([i, j]) => [{a:[i - 0.75, j], h:PI / 2, H:H(13.4), k:"us_diner"}, {a:[i + 0.75, j], h:-PI / 2, H:H(13.4), k:"us_diner"}]), {a:[26.0, 20.4], b:[27.2, 20.4], h:PI, H:H(13), k:"us_bench"}],
  sitLines:{us_diner:["햄버거가 내 얼굴만 해! 🍔", "밀크셰이크 쭈욱~ 🥤", "감자튀김은 케첩에 콕 🍟"], us_bench:["다람쥐야 이리 와~ 🐿️", "색소폰 소리 좋다 🎷", "빌딩이 하늘까지 닿겠어 🏙️"]},
  use:[
    {at:[4.6, 5.6], k:"liberty", h:PI, r:0.9},
    {at:[12.7, 7.4], k:"burger", h:PI, r:0.8},
    {at:[20.8, 5.6], k:"photo", h:PI, r:0.9},
    {at:[26.6, 7.4], k:"stage", h:0, r:0.9},
    {at:[21.6, 9.6], k:"pretzel", h:PI, r:0.75},
    {at:[6.0, 12.5], k:"taxi", h:PI, r:0.7},
    {at:LINE, k:"hoop", h:-PI / 2, r:0.9},
    {at:[PLATE[0], PLATE[1] - 0.2], k:"bat", h:PI, r:0.9},
    {at:[TALK[0], TALK[1] + 1.3], k:"talk", h:PI, r:0.85},
    {at:[36.7, 6.6], k:"museum", h:PI, r:0.9},
    {at:[43.6, 6.2], k:"pizza", h:PI, r:0.8},
    {at:[38.6, 26.4], k:"pond", h:PI, r:0.9},
    {at:[25.3, 18.2], k:"busk", h:PI, r:0.9}],
  npc:{uemily:[TALK[0], TALK[1] - 0.85, 0], upizza:[43.0, 4.05, 0], uwait:[12.7, 5.2, 0], uhot:[21.6, 7.7, 0], ucoach:[5.4, 16.3, 2.8], usax:[25.2, 16.3, 0], ucop:[17.6, 9.6, 0]},
  /* 농구: ok면 림을 통과해 바닥으로, 아니면 백보드 맞고 튕겨 나감 */
  hoop:{pot:HOOP, line:LINE, face:-PI / 2,
    throw(n, ok){ if(!W || !W.balls) return; const A = W.balls.list[n % 5]; A.side = (rnd(n + (K.clock() % 53)) - 0.5) * 0.06; W.balls.throw(n, [LINE[0] - 0.3, LINE[1], 40], ok ? [HOOP[0], HOOP[1], 76] : [HOOP[0] - 0.1 + rnd(n) * 0.3, HOOP[1] + (rnd(n + 5) - 0.5) * 0.9, 80], ok, 1.5, 900); },
    reset(){ if(W && W.balls) W.balls.reset(); }},
  /* 야구: ok면 딱! 하고 외야로 날아감, 아니면 뒷그물로 스트라이크 */
  bat:{pot:[PLATE[0], 24.0], line:[PLATE[0] + 0.45, PLATE[1] - 0.2], face:PI,
    throw(n, ok){ if(!W || !W.bb) return; const r = rnd(n + (K.clock() % 71)); if(ok) W.bb.throw(n, [PLATE[0], PLATE[1] - 0.4, 26], [PLATE[0] + (r - 0.5) * 9, 23.2, 4], true, 2.6, 1200); else W.bb.throw(n, [MOUND[0], MOUND[1], 26], [PLATE[0] + (r - 0.5) * 0.5, 30.8, 16], false, 0.25, 520); },
    reset(){ if(W && W.bb) W.bb.reset(); }},
};

const def = {
  id:"usa",
  zones:{
    us_ave:{name:"브로드웨이", color:"#D9463A", rect:[EXT[0], EXT[1], EXT[2], 10.4], label:[16, 10.4, "bottom"]},
    us_court:{name:"길거리 농구장", color:"#C9713A", rect:[EXT[0], 14.2, 11, EXT[3]], label:[5.4, EXT[3], "bottom"]},
    us_park:{name:"센트럴파크", color:"#8CC478", rect:[21, 14.2, EXT[2], EXT[3]], label:[34, EXT[3], "bottom"]},
    us_ball:{name:"야구장", color:"#B9D99A", rect:[EXT[0], 22.4, 21, EXT[3]], label:[10, EXT[3], "bottom"]}},
  outline:[[EXT[0], EXT[1]], [EXT[2], EXT[1]], [EXT[2], EXT[3]], [EXT[0], EXT[3]]],
  walk:[[EXT[0], 4.5], [EXT[2], 4.5], [EXT[2], 31.15], [EXT[0], 31.15]],
  ext:EXT,
  top:5.4,
  allPts:V => [V(EXT[0], 0, EXT[1]), V(EXT[2], 0, EXT[1]), V(EXT[2], 0, EXT[3]), V(EXT[0], 0, EXT[3]), V(EXT[0], 5.0, EXT[1]), V(EXT[2], 5.0, EXT[1]), V(3.6, 5.4, 3.4)],
  lamps:[[3.6, 6, 3.0], [13.6, 6, 2.6], [20.8, 6, 3.4], [26.6, 7, 2.8], [5.4, 18, 3.0], [26.6, 18.5, 2.6], [16, 20, 2.6], [36.7, 6.5, 3.0], [44, 6.4, 2.6], [38.6, 22.8, 3.0], [10, 27, 3.2]],
  glow:{color:0xFFD9A0, at:[16, 9, 2.2]},
  eggs:[],
  people:[],
  paintFloor(c, dark, KIT){ if(!K && KIT) K = KIT; paint(c, dark); },
  build(KIT){
    K = KIT; LG.length = 0; W = {recolor:[], glows:[], extraBoxes:[]}; T = kit(K, W, LG);
    const egg = (id, at, emo, lines) => ({id, at, emo, lines});
    def.eggs = [
      egg("us_liberty", [3.6, 3.4, 140], ["🗽", "🔥"], ["자유의 여신상! 횃불을 높이 들었어 🗽", "프랑스가 미국에 준 선물이래 🎁", "왕관에 뾰족한 게 일곱 개야"]),
      egg("us_hydrant", [9.6, 9.7, 18], ["🚒", "💦"], ["빨간 소화전! 영화에서 물 뿜던 그거 💦"]),
      egg("us_mail", [19.2, 9.7, 34], ["📫", "✉️"], ["미국 우체통은 파란색이네 📫", "'MAIL'은 편지라는 뜻이야 ✉️"]),
      egg("us_steam", [26.4, 11.6, 14], ["♨️", "🕳️"], ["맨홀에서 김이 모락모락 ♨️", "뉴욕 길바닥은 원래 이렇대!"]),
      egg("us_board", [20.8, 3.9, 120], ["📺", "🤩"], ["전광판에 크레용팜이 나와! 🤩", "어? 저기 내 얼굴이다!! 😲", "아이 러브 떡볶이… 누가 만들었지 🤭"]),
      egg("us_empire", [15.1, -3, 200], ["🏙️", "😮"], ["저 빌딩 진짜 높다 😮", "꼭대기 빨간 불이 깜빡깜빡"]),
      egg("us_squirrel", [30.2, 18.6, 12], ["🐿️", "🌰"], ["다람쥐다! 도토리 줄까? 🌰", "꼬리가 몸보다 커 🐿️"]),
      egg("us_light", [13.6, 9.9, 80], ["🚦", "🚶‍♀️"], ["미국 신호등은 노란 통에 들어 있네 🚦"]),
      egg("us_marquee", [26.6, 5.7, 54], ["🎭", "💡"], ["전구가 반짝반짝! 오늘 공연은 유나의 모험 🎭"]),
      egg("us_taxi", [21.9, 13.3, 24], ["🚕", "🙋‍♀️"], ["노란 택시! 손 들고 '택시!' 하면 서 🙋‍♀️"])];
    def.eggs.push(egg("us_bus", [36.7, 13.3, 40], ["🚌", "🎒"], ["노란 스쿨버스! 미국 애들은 이거 타고 학교 간대 🚌", "멈춤 표지판이 옆에 달려 있어 🛑"]), egg("us_dino", [36.7, 4.1, 50], ["🦖", "🦴"], ["공룡 뼈 전시래! 티라노사우루스 🦖", "박물관이 살아 있다~ 🦴"]),
      egg("us_fount", [POND.ci, POND.cj, 34], ["⛲", "🪙"], ["분수가 솨아아~ ⛲", "오리 가족이 헤엄친다 🦆"]), egg("us_rock", [30.6, 25.6, 18], ["🪨", "🧗"], ["센트럴파크엔 이런 큰 바위가 많대 🪨"]), egg("us_score", [3.3, 23.3, 56], ["⚾", "📣"], ["3 대 2! 홈팀이 이기고 있어 📣"]));
    buildCity(); buildStreet(); buildBig(); buildDynamic();
    const RR = KIT.R; if(document.fonts && !document.fonts.check(`40px ${K.FONT}`)) document.fonts.load(`40px ${K.FONT}`).then(() => { if(RR && RR.atlas) RR.atlas.paint(!!RR.dark); }).catch(() => {});
  },
  init(KIT){ LG.forEach(g => g.dispose()); LG.length = 0; },
  tick(KIT, now, t, dt){ T.boxTick(KIT); animate(KIT.clock ? KIT.clock() : now); },
  theme(KIT, dark){ if(W && T) T.recolor(dark); },
};
export default def;
