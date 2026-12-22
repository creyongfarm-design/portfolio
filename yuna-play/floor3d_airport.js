/* 크레용 국제공항 3D (2026-12-01 감독님 "공항이 필요해보임") — tower3d_floor.js 층 정의, 유나 모드로만 감
   타워 동쪽 아치나 지도에서 옴. 아래 가운데 문 (17, 21.9) = 타워로 돌아감. 실내 (앞은 낮게). 칸 i 0~34 · j 0~22
   - 먼 쪽: 통유리 너머 활주로 (비행기가 뜨고 내림) · 출발 안내판 · 탑승구 1 도쿄 · 탑승구 2 뉴욕
   - 왼쪽: 체크인 카운터 · 여권 도장 책상      - 가운데: 보안 검색 (가방이 지나감) · 대기 의자
   - 오른쪽: 면세점 · 짐 찾는 곳 (도는 벨트, 외국에서 돌아오면 여기로 나옴)
   움직이는 것: 창밖 비행기 · 검색대 가방 · 짐 벨트 가방 */
import { kit, paintKit, PI, rnd, D, H, THREE } from "./floor3d_kit.js";

const EXT = [-0.5, -0.5, 34.5, 22.5];
const GATE = [17, 21.9], SPAWN = [17, 19.2, PI], ARRIVE = [27.2, 18.8, PI];
const G1 = [6.0, 1.6], G2 = [28.0, 1.6], XRAY = {i0:14.6, i1:19.4, j:7.2}, BELT = {ci:27.2, cj:14.6, rx:3.0, ry:1.5};
const SEATROWS = [[4.5, 12.6], [4.5, 15.0], [11.5, 12.6], [11.5, 15.0]];
const CEIL = [5, 12, 19, 26, 32].flatMap(i => [5, 11, 17].map(j => [i, j]));

let K = null, W = null, T = null;
const LG = [];
const WALL = D("#F1F3F5", "#3A3D40"), NAVY = D("#2F4A6E", "#1C2C44"), SKYB = D("#4E8FD0", "#2A4E78"), WHITE = D("#FFFFFF", "#8A847C"), STEEL = D("#C9CDD2", "#5A5E62"), DARK = D("#3A3D42", "#24262A"), GLASS = D("#CFEAF5", "#22384A"), PINK = D("#F4A7B9", "#7A5866"), WOOD = D("#D9B98F", "#6B5440"), GOLD = D("#E8C36A", "#B8964A"), INK = "#2A2A28";

function paint(c, dark){
  const p = paintKit(c, dark, K), v = p.v;
  p.rect(EXT[0], EXT[1], EXT[2], EXT[3], v("#E9ECEF", "#3E4144"));
  for(let i = 0; i <= 34; i += 2) p.line(i, EXT[1], i, EXT[3], v("rgba(90,100,110,.1)", "rgba(0,0,0,.22)"), 0.02); for(let j = 0; j <= 22; j += 2) p.line(EXT[0], j, EXT[2], j, v("rgba(90,100,110,.1)", "rgba(0,0,0,.22)"), 0.02);
  p.rr(2.6, 11.6, 21.4, 16.6, 0.4, v("#D6E4F2", "#2E3A48")); p.rr(23.2, 3.4, 34, 9.6, 0.4, v("#FBE9D2", "#4A3C2C")); p.rr(23.2, 12.2, 31.4, 17.2, 0.4, v("#E2E6EA", "#34383C"));
  [[G1, "🗼 도쿄"], [G2, "🗽 뉴욕"]].forEach(([g, t]) => { p.rr(g[0] - 1.4, 0.2, g[0] + 1.4, 3.4, 0.2, v("#FFE08A", "#7A6A30")); p.text(t, g[0], 2.6, 6.4, v("#3A3632", "#F2E6C8")); });
  p.rect(13.6, 9.6, 20.4, 9.72, v("#F2C94C", "#8A7430")); p.text("보안 검색 ➜", 17, 10.2, 5, v("rgba(47,74,110,.55)", "rgba(169,203,234,.4)"));
  p.rr(15.2, 20.4, 18.8, 22.4, 0.2, v("#2F4A6E", "#1C2C44")); p.text("타워 가는 문", 17, 21.4, 5.4, v("#FFFFFF", "#D6DEF2")); p.text("도착 ARRIVALS", 27.2, 18.2, 5, v("rgba(47,74,110,.5)", "rgba(169,203,234,.35)"));
  if(dark) CEIL.forEach(([i, j]) => p.glow(i, j, 3.6, "rgba(225,240,255,.13)"));
}
function buildShell(){
  const {B, text, gl, post, wallArt, quad} = T;
  // 먼 쪽: 통유리 (아래 턱 + 유리 + 기둥) · 위 띠 · 출발 안내판
  B(EXT[0] + 0.3, EXT[1] + 0.01, 34.4, 0.29, 10, WALL, 0, {r:0.02}); B(EXT[0] + 0.3, -0.42, 34.4, 0.12, 112, GLASS, 10, {r:0, cls:"glass"}); for(let i = EXT[0]; i <= EXT[2]; i += 3.5) B(i - 0.08, EXT[1] + 0.02, 0.16, 0.27, 112, STEEL, 10, {r:0.01, cls:"s"});   // 기둥은 턱 위에 올림 (턱 앞면과 겹치면 기둥 아래가 지글거림)
  B(EXT[0], EXT[1], 35, 0.36, 26, NAVY, 122, {r:0.02}); text("CREYONG INTERNATIONAL AIRPORT", 17, -0.12, 138, "i", 7.2, D("#FFFFFF", "#E6ECF6")); text("크레용 국제공항 ✈️", 17, -0.12, 127.5, "i", 3.6, D("#FFE08A", "#C9B060"));
  [[EXT[0], 0.3], [EXT[2] - 0.3, 0.3]].forEach(([i]) => { B(i, EXT[1], 0.3, 9.5, 120, WALL, 0, {r:0.02}); B(i, 9.0, 0.3, 13.5, 50, WALL, 0, {r:0.02}); });
  [[EXT[0] + 0.3, 15.3], [18.7, EXT[2] - 0.3]].forEach(([a, b]) => { B(a, 22.2, b - a, 0.12, 8, WALL, 0, {r:0.02}); B(a, 22.23, b - a, 0.05, 20, GLASS, 8, {r:0, cls:"glass"}); });
  [15.3, 18.7].forEach(i => post(i, 22.26, 0.07, 74, NAVY, 0, "m", 10)); B(15.2, 22.16, 3.6, 0.2, 13, NAVY, 70, {r:0.03}); text("🚌 타워 가는 문", 17, 22.15, 76.5, "-i", 4.0, D("#FFFFFF", "#E6ECF6"));
  CEIL.forEach(([i, j]) => { B(i - 1.2, j - 0.12, 2.4, 0.24, 2, D("#FFFFFF", "#FFF4D8"), 150, {r:0.04, cls:"glow"}); gl(i, j, 148, 60, "#EAF4FF", (tm, dk) => dk ? 0.45 : 0); });
  // 출발 안내판 (천장에 매달림)
  [14.2, 19.8].forEach(i => post(i, 4.0, 0.02, 40, STEEL, 108, "s", 5)); B(13.6, 3.9, 6.8, 0.2, 30, D("#1E2630", "#12181E"), 78, {r:0.03});
  wallArt(13.7, 20.3, 4.11, 79.5, 106.5, (c, w, h) => { c.fillStyle = "#12181E"; c.fillRect(0, 0, w, h); c.textBaseline = "middle"; c.font = `800 ${h * 0.17}px ${K.FONT}`; c.textAlign = "left"; c.fillStyle = "#FFD27A"; c.fillText("출발 DEPARTURES", w * 0.04, h * 0.14);
    [["10:30", "도쿄 TOKYO", "1", "탑승 중", "#7FE0A0"], ["13:00", "뉴욕 NEW YORK", "2", "탑승 중", "#7FE0A0"], ["??:??", "조선 한양", "⏳", "지도에서 타임슬립", "#FFB6CF"]].forEach(([tm, to, g, stt, col], k) => { const y = h * (0.38 + k * 0.21); c.fillStyle = "#FFFFFF"; c.fillText(tm, w * 0.04, y); c.fillText(to, w * 0.2, y); c.fillStyle = "#7FE0FF"; c.fillText(g, w * 0.62, y); c.fillStyle = col; c.fillText(stt, w * 0.7, y); }); }, "i", 30);
  // 탑승구 둘
  [[G1, "GATE 1", "도쿄 TOKYO 🗼"], [G2, "GATE 2", "뉴욕 NEW YORK 🗽"]].forEach(([g, a, b]) => { [g[0] - 1.5, g[0] + 1.5].forEach(i => post(i, 0.1, 0.08, 70, SKYB, 0, "m", 8)); B(g[0] - 1.6, 0.0, 3.2, 0.2, 18, SKYB, 60, {r:0.03}); text(a, g[0], 0.22, 72, "i", 4.6, D("#FFFFFF", "#E6ECF6")); text(b, g[0], 0.22, 64.5, "i", 2.8, D("#FFE08A", "#C9B060"));
    B(g[0] + 1.9, 0.6, 0.7, 0.5, 17, WHITE, 0, {r:0.04}); B(g[0] + 1.95, 0.62, 0.6, 0.06, 8, D("#9FE0D0", "#6FD0BC"), 18, {r:0.01, cls:"glow"}); [[-1.2], [1.2]].forEach(([d]) => { post(g[0] + d, 3.3, 0.03, 14, STEEL, 0, "s", 6); }); T.rod([g[0] - 1.2, 3.3, 13], [g[0] + 1.2, 3.3, 13], 0.014, D("#D9463A", "#6E2620"), "m", 4); });
}
function buildLeft(){
  const {B, C, ball, disc, post, text, gl} = T;
  // 체크인 카운터 둘 (짐 저울 · 컨베이어)
  [[3.0, PINK], [6.6, SKYB]].forEach(([i, c], k) => { B(i, 6.0, 2.6, 0.8, 17, WHITE, 0, {r:0.04}); B(i + 0.01, 6.76, 2.58, 0.06, 9, c, 4, {r:0.01}); B(i + 0.2, 6.1, 0.6, 0.3, 9, DARK, 17, {r:0.03}); B(i + 0.24, 6.38, 0.52, 0.03, 7, D("#9FE0D0", "#6FD0BC"), 18.5, {r:0.01, cls:"glow"}); B(i + 2.7, 5.9, 0.8, 1.0, 5, STEEL, 0, {r:0.03, cls:"s"}); B(i + 2.75, 5.95, 0.7, 0.9, 0.8, DARK, 5, {r:0.02});
    post(i + 1.3, 5.6, 0.02, 44, STEEL, 0, "s", 5); B(i + 0.5, 5.56, 1.6, 0.06, 10, c, 44, {r:0.02}); text(k ? "CHECK-IN B" : "CHECK-IN A", i + 1.3, 5.63, 49, "i", 2.6, D("#FFFFFF", "#F2F2F2")); });
  B(10.0, 6.3, 0.5, 0.6, 12, D("#E8823A", "#7A441E"), 5, {r:0.08}); B(10.12, 6.5, 0.26, 0.2, 3, DARK, 17, {r:0.03});
  text("체크인 · 탑승권 받는 곳", 5.6, 6.83, 9.5, "i", 2.6, D("#FFFFFF", "#F2F2F2"));
  // 여권 도장 책상
  B(1.0, 9.6, 2.0, 0.8, 19, NAVY, 0, {r:0.04}); B(0.9, 9.5, 2.2, 1.0, 1.6, WOOD, 19, {r:0.02}); B(1.3, 9.8, 0.34, 0.24, 1.4, D("#8E3329", "#481C17"), 20.6, {r:0.02}); disc(2.2, 9.95, 0.07, 20.6, 4, D("#6E4A30", "#38261A"), "m", 8); disc(2.2, 9.95, 0.1, 20.6, 1, D("#D9463A", "#6E2620"), "m", 10);
  [1.0, 3.0].forEach(i => post(i, 9.5, 0.03, 50, STEEL, 0, "s", 6)); B(0.9, 9.46, 2.2, 0.06, 12, WHITE, 42, {r:0.02}); text("📕 여권 도장", 2.0, 9.53, 48, "i", 3.0, D("#2F4A6E", "#A9CBEA"));
  // 대기 의자 (창 쪽을 봄)
  SEATROWS.forEach(([i, j]) => { B(i, j + 0.5, 5.0, 0.1, 5, STEEL, 0, {r:0.01, cls:"s"}); for(let k = 0; k < 5; k++){ B(i + 0.08 + k * 1.0, j, 0.84, 0.7, 2.4, k % 2 ? SKYB : NAVY, 11, {r:0.06}); B(i + 0.08 + k * 1.0, j + 0.6, 0.84, 0.12, 13.6, k % 2 ? SKYB : NAVY, 13.4, {r:0.05}); } [0.2, 4.7].forEach(d => B(i + d, j + 0.1, 0.1, 0.48, 11, STEEL, 0, {r:0.01, cls:"s"})); });
  [[10.4, 13.8, "#F4A7B9"], [3.6, 16.0, "#A8DCC8"]].forEach(([i, j, c]) => { B(i, j, 0.5, 0.32, 16, C(c), 3, {r:0.06}); post(i + 0.25, j + 0.16, 0.012, 14, STEEL, 19, "s", 4); B(i + 0.1, j + 0.14, 0.3, 0.04, 1.6, STEEL, 32, {r:0.01}); [[0.08], [0.42]].forEach(([d]) => ball(i + d, j + 0.16, 1.6, 0.05, DARK, "s", 6)); });
}
function buildMid(){
  const {B, C, ball, disc, post, text, rod} = T;
  // 보안 검색대: 컨베이어 + 엑스레이 통 + 금속 탐지 문
  B(XRAY.i0, XRAY.j - 0.4, XRAY.i1 - XRAY.i0, 0.8, 15, STEEL, 0, {r:0.03, cls:"s"}); B(XRAY.i0 + 0.05, XRAY.j - 0.34, XRAY.i1 - XRAY.i0 - 0.1, 0.68, 1, DARK, 15, {r:0.01});
  B(16.2, XRAY.j - 0.5, 1.6, 1.0, 26, D("#DDE2E6", "#565A5E"), 16, {r:0.06}); B(16.25, XRAY.j + 0.46, 1.5, 0.05, 12, D("#2A2A28", "#18181A"), 18, {r:0.01}); text("X-RAY", 17, XRAY.j + 0.53, 36, "i", 3.0, D("#2F4A6E", "#A9CBEA")); B(17.9, XRAY.j + 0.6, 0.7, 0.4, 16, WHITE, 16, {r:0.03}); B(17.95, XRAY.j + 0.98, 0.6, 0.03, 10, D("#7FE0FF", "#5AC8F0"), 20, {r:0.01, cls:"glow"});
  [[20.6, 6.9], [20.6, 8.1]].forEach(([i, j]) => B(i - 0.1, j - 0.1, 0.2, 0.2, 60, D("#DDE2E6", "#565A5E"), 0, {r:0.03})); B(20.5, 6.8, 0.2, 1.4, 6, D("#DDE2E6", "#565A5E"), 60, {r:0.03}); ball(20.6, 7.5, 68, 0.06, D("#62BCA8", "#8FE0CC"), "glow", 6);
  [[14.0, 9.0], [21.4, 9.0]].forEach(([i, j]) => post(i, j, 0.03, 26, STEEL, 0, "s", 6)); rod([14.0, 9.0, 24], [21.4, 9.0, 24], 0.016, NAVY, "m", 4);
  // 안내 로봇 · 화분
  { const i = 21.6, j = 12.0; disc(i, j, 0.3, 0, 4, WHITE, "s", 14); const b = ball(i, j, 18, 0.3, WHITE, "s", 12); b.scale.y = 1.3; ball(i, j, 38, 0.22, WHITE, "s", 12); B(i - 0.14, j + 0.17, 0.28, 0.04, 6, D("#2A2A28", "#18181A"), 35, {r:0.02}); [-0.06, 0.06].forEach(d => ball(i + d, j + 0.21, 38.4, 0.03, D("#7FE0FF", "#5AC8F0"), "glow", 6)); B(i - 0.16, j + 0.26, 0.32, 0.03, 9, D("#7FE0FF", "#5AC8F0"), 14, {r:0.01, cls:"glow"}); }
  [[13.0, 17.6, "#A8DCC8"], [21.0, 17.6, "#F4A7B9"], [14.6, 21.3, "#F6E39A"], [19.4, 21.3, "#A9CBEA"]].forEach(([i, j, c]) => T.planter(i, j, c));
}
function buildRight(){
  const {B, C, ball, disc, post, text, gl, wallArt} = T, RB = ["#F4A7B9", "#F9C99B", "#F6E39A", "#A8DCC8", "#A9CBEA", "#C8B4D0"];
  // 면세점
  B(23.6, 3.6, 10.2, 0.7, 40, D("#FFFFFF", "#6A6660"), 0, {r:0.03}); [14, 27].forEach(z => B(23.55, 3.57, 10.3, 0.78, 1.2, GOLD, z, {r:0}));
  for(let r = 0; r < 3; r++) for(let k = 0; k < 14; k++) B(23.8 + k * 0.7, 3.95, 0.5, 0.3, 8 + (k + r) % 3 * 2, C(r === 0 ? ["#6E3A1E", "#8E3329", "#C9A26B"][k % 3] : RB[(k + r) % 6]), r * 13 + 1.5, {r:0.03});
  B(26.0, 6.6, 3.6, 1.2, 15, D("#FFFFFF", "#6A6660"), 0, {r:0.05}); B(25.95, 6.55, 3.7, 1.3, 1.6, GOLD, 15, {r:0.03}); for(let k = 0; k < 8; k++) B(26.2 + (k % 4) * 0.84, 6.8 + (k / 4 | 0) * 0.5, 0.6, 0.34, 4 + k % 2 * 2, C(["#6E3A1E", "#D9463A", "#E8C36A", "#F4A7B9"][k % 4]), 16.6, {r:0.03});
  { const i = 31.8, j = 7.2, c = D("#F4F1EA", "#7A766E"); const b = ball(i, j, 12, 0.36, c, "m", 12); b.scale.y = 1.05; ball(i, j + 0.03, 27, 0.28, c, "m", 12); [-0.2, 0.2].forEach(d => ball(i + d, j, 35, 0.1, c, "m", 8)); [-0.1, 0.1].forEach(d => ball(i + d, j + 0.25, 29, 0.028, INK, "s", 6)); B(i - 0.2, j + 0.1, 0.4, 0.2, 4, SKYB, 18, {r:0.08}); }
  B(27.0, 3.55, 3.6, 0.08, 12, D("#2A2A28", "#18181A"), 44, {r:0.03}); text("DUTY FREE 면세점", 28.8, 3.65, 50, "i", 3.6, D("#F2D58A", "#C9A85A")); gl(28.8, 5.6, 40, 60, "#FFE9B8", (tm, dk) => dk ? 0.45 : 0);
  // 짐 찾는 곳: 타원 벨트 (가방은 움직이는 메시) · 가운데 기둥 · 화면
  { const N = 20; for(let k = 0; k < N; k++){ const a = k / N * PI * 2, x = BELT.ci + Math.cos(a) * BELT.rx, y = BELT.cj + Math.sin(a) * BELT.ry; const o = K.sm(K.rbox(1.05, T.hz(11), 0.8, 0.03), k % 2 ? D("#4A4E55", "#26282C") : D("#3A3D42", "#1E2024"), T.X(x), T.hz(5.5), T.Z(y), null, "s"); o.rotation.y = -a + PI / 2; }
    B(BELT.ci - 1.9, BELT.cj - 0.55, 3.8, 1.1, 20, D("#DDE2E6", "#565A5E"), 0, {r:0.2}); B(BELT.ci - 0.8, BELT.cj + 0.5, 1.6, 0.08, 12, D("#1E2630", "#12181E"), 22, {r:0.02}); text("짐 찾는 곳 🧳", BELT.ci, BELT.cj + 0.6, 28, "i", 2.8, D("#FFD27A", "#FFD27A")); }
}
function buildOutside(){
  const {B, post, text, gl} = T;
  // 창밖: 활주로 · 풀밭 · 관제탑 · 먼 산
  B(EXT[0] - 20, -16, 75, 15.4, 2, D("#B9D99A", "#2C4428"), -3, {r:0}); B(EXT[0] - 20, -9.4, 75, 4.4, 1, D("#6A6E74", "#2E3034"), -0.8, {r:0}); for(let i = -18; i < 54; i += 4) B(i, -7.3, 2, 0.24, 0.6, D("#FFFFFF", "#9A9A9A"), 0.2, {r:0});
  B(30.6, -13.4, 1.4, 1.4, 150, D("#DDE2E6", "#3A3E42"), 0, {r:0.05}); B(30.0, -14.0, 2.6, 2.6, 22, D("#9CCBE6", "#2E4C66"), 150, {r:0.1, cls:"glass"}); B(29.9, -14.1, 2.8, 2.8, 5, NAVY, 172, {r:0.1}); post(31.3, -12.7, 0.04, 30, STEEL, 177, "s", 5); gl(31.3, -12.7, 208, 20, "#FF6A5A", tm => 0.4 + Math.sin(tm * 0.005) * 0.4);
  [[4, -22, 9, 0.5], [20, -24, 11, 0.6], [38, -22, 8, 0.5]].forEach(([i, j, r, sy]) => { const o = K.sm(K.sph(r, 18, 12), D("#9CBFA0", "#24382C"), T.X(i), -0.6, T.Z(j), null, "m"); o.scale.set(1.3, sy, 0.6); });
}
function planeGeo(M, c1, c2){   // 길이 9칸쯤. 코가 +x
  M.add(new THREE.CylinderGeometry(0.62, 0.62, 7.4, 14), "#FFFFFF", 0, 0, 0, 0, 0, PI / 2); M.add(new THREE.SphereGeometry(0.62, 14, 10), "#FFFFFF", 3.7, 0, 0, 0, 0, 0, [1.7, 1, 1]); M.add(new THREE.ConeGeometry(0.62, 2.2, 14), "#FFFFFF", -4.7, 0.12, 0, 0, 0, PI / 2);
  M.add(new THREE.BoxGeometry(7.6, 0.07, 0.18), c1, 0, -0.1, 0.63); M.add(new THREE.BoxGeometry(1.9, 0.14, 7.4), D("#E6ECF2", "#6A7078"), 0.2, -0.32, 0); [-2.2, 2.2].forEach(z => M.add(new THREE.CylinderGeometry(0.26, 0.26, 1.2, 10), c2, 0.7, -0.62, z, 0, 0, PI / 2));
  M.add(new THREE.BoxGeometry(1.3, 1.7, 0.1), c1, -4.5, 1.05, 0, 0, 0, -0.42); M.add(new THREE.BoxGeometry(1.0, 0.08, 2.6), D("#E6ECF2", "#6A7078"), -4.6, 0.3, 0);
  for(let k = 0; k < 12; k++) M.add(new THREE.BoxGeometry(0.26, 0.2, 0.02), "#3A4A5E", -3.0 + k * 0.52, 0.22, 0.615); M.add(new THREE.BoxGeometry(0.5, 0.26, 0.04), "#3A4A5E", 4.25, 0.2, 0.36, 0, 0.5, 0);
  [[2.6, 0], [-0.4, 1.4], [-0.4, -1.4]].forEach(([x, z]) => { M.add(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 5), "#8A8F96", x, -0.82, z); M.add(new THREE.SphereGeometry(0.16, 8, 6), "#2A2A28", x, -1.06, z); });
}
function buildDynamic(){
  const {Merge, dynMesh} = T;
  W.planes = [["#FF8FB8", "#F4A7B9"], ["#4E8FD0", "#A9CBEA"]].map(([c1, c2], k) => { const M = Merge(); planeGeo(M, c1, c2); const m = dynMesh(M.geo()); m.position.set(T.X(-30), 1.2, T.Z(-7.2)); return {m, off:k * 9}; });
  W.bags = [["#D9463A", 0], ["#4E8FD0", 0.3], ["#F2C94C", 0.62], ["#62BCA8", 0.85]].map(([c, ph]) => { const M = Merge(); M.add(new THREE.BoxGeometry(0.62, 0.44, 0.3), c, 0, 0.22, 0); M.add(new THREE.BoxGeometry(0.2, 0.06, 0.06), "#2A2A28", 0, 0.47, 0); M.add(new THREE.BoxGeometry(0.64, 0.05, 0.32), "#FFFFFF", 0, 0.3, 0); return {m:dynMesh(M.geo()), ph}; });
  { const M = Merge(); M.add(new THREE.BoxGeometry(0.6, 0.36, 0.46), "#F4A7B9", 0, 0.18, 0); M.add(new THREE.BoxGeometry(0.2, 0.05, 0.06), "#2A2A28", 0, 0.4, 0); W.xbag = dynMesh(M.geo()); }
  T.glowInit();
}
function animate(tm, dt){
  if(!W || !W.gm) return;
  // 비행기: 왼쪽에서 달려와 가운데쯤에서 떠오름 (18초마다 한 대씩)
  W.planes.forEach(P => { const cyc = ((tm / 1000 + P.off) % 18), u = cyc / 8; if(u > 1){ P.m.visible = false; return; } P.m.visible = true; const x = -30 + u * u * 90, up = Math.max(0, x - 14); P.m.position.set(T.X(x), 1.1 + up * 0.22, T.Z(-7.2)); P.m.rotation.z = up > 0 ? Math.min(0.24, up * 0.03) : 0; });
  W.bags.forEach(Bg => { const a = (tm * 0.00007 + Bg.ph) * PI * 2; Bg.m.position.set(T.X(BELT.ci + Math.cos(a) * BELT.rx), T.hz(11), T.Z(BELT.cj + Math.sin(a) * BELT.ry)); Bg.m.rotation.y = -a + PI / 2; });
  { const L = XRAY.i1 - XRAY.i0 - 0.8, u = (tm * 0.00016) % 1, x = XRAY.i0 + 0.4 + u * L; W.xbag.position.set(T.X(x), T.hz(16), T.Z(XRAY.j)); W.xbag.visible = !(x > 16.2 && x < 17.8); }
  T.glowTick(tm);
}

export const AIRPORT = {
  name:"크레용 국제공항",
  gate:GATE, spawnGate:SPAWN, arrive:ARRIVE,
  /* 앉는 자리를 의자 앞쪽으로 (2026-12-05 감독님 "무릎이 묻히는게 아쉬워"): 깊이 0.3이면 무릎·정강이가 방석 속에 묻혔음 */
  seats:SEATROWS.map(([i, j]) => ({a:[i + 0.5, j + 0.12], b:[i + 4.5, j + 0.12], h:PI, H:H(13.4), k:"ap_seat"})),
  sitLines:{ap_seat:["비행기 뜬다!! ✈️", "탑승 시간 언제지… 두근두근 💓", "창가 자리 앉고 싶다 🪟", "딩동~ 방송 나왔어 📢"]},
  use:[
    {at:[4.3, 7.7], k:"checkin", h:PI, r:0.8},
    {at:[2.0, 11.2], k:"pass", h:PI, r:0.8},
    {at:[15.4, 8.5], k:"sec", h:PI, r:0.8},
    {at:[27.8, 8.6], k:"duty", h:PI, r:0.8},
    {at:[27.2, 17.0], k:"bag", h:PI, r:0.9},
    {at:[17, 2.0], k:"window", h:PI, r:1.2},
    {at:[G1[0], 4.2], k:"tokyo", h:PI, r:1.5},
    {at:[G2[0], 4.2], k:"ny", h:PI, r:1.5}],
  npc:{acheck:[4.3, 5.4, 0], asec:[19.6, 8.6, -PI / 2], aduty:[30.4, 6.0, 0.3], apilot:[9.4, 3.0, 0.6], acrew:[25.0, 2.6, -0.5]},
};

const def = {
  id:"airport",
  zones:{
    ap_gate:{name:"탑승구", color:"#4E8FD0", rect:[EXT[0], EXT[1], EXT[2], 3.6], label:[17, 3.6, "bottom"]},
    ap_check:{name:"체크인", color:"#E8B5C8", rect:[EXT[0], 3.6, 13, 11.4], label:[6, 11.4, "bottom"]},
    ap_wait:{name:"대기실", color:"#6E98CF", rect:[2.4, 11.4, 21.6, 16.8], label:[12, 16.8, "bottom"]},
    ap_duty:{name:"면세점", color:"#E8A04A", rect:[23, 3.2, EXT[2], 9.8], label:[28.6, 9.8, "bottom"]},
    ap_bag:{name:"짐 찾는 곳", color:"#8A8F96", rect:[23, 12, EXT[2], 17.4], label:[27.2, 17.4, "bottom"]}},
  outline:[[EXT[0], EXT[1]], [EXT[2], EXT[1]], [EXT[2], EXT[3]], [EXT[0], EXT[3]]],
  walk:[[EXT[0], EXT[1]], [EXT[2], EXT[1]], [EXT[2], 22.15], [EXT[0], 22.15]],
  ext:EXT,
  top:5.2,
  allPts:V => [V(EXT[0], 0, EXT[1]), V(EXT[2], 0, EXT[1]), V(EXT[2], 0, EXT[3]), V(EXT[0], 0, EXT[3]), V(EXT[0], 4.8, EXT[1]), V(EXT[2], 4.8, EXT[1])],
  lamps:[[5, 6, 4.4], [17, 7, 4.4], [28, 6, 4.4], [9, 14, 4.0], [27, 15, 4.0], [17, 20, 3.6]],
  glow:{color:0xEAF4FF, at:[17, 10, 3.6]},
  eggs:[],
  people:[],
  paintFloor(c, dark, KIT){ if(!K && KIT) K = KIT; paint(c, dark); },
  build(KIT){
    K = KIT; LG.length = 0; W = {recolor:[], glows:[], extraBoxes:[]}; T = kit(K, W, LG);
    const egg = (id, at, emo, lines) => ({id, at, emo, lines});
    def.eggs = [
      egg("ap_board", [17, 4.1, 92], ["🛫", "⏰"], ["출발 안내판! 도쿄행은 1번 탑승구 🛫", "조선 가는 비행기는… 없네 ⏳"]),
      egg("ap_tower", [31.3, -3, 150], ["🗼", "📡"], ["관제탑! 비행기한테 길을 알려 준대 📡", "빨간 불이 깜빡깜빡"]),
      egg("ap_robot", [21.6, 12.0, 44], ["🤖", "👋"], ["안내 로봇이 인사했어 👋", "화장실은 왼쪽이라고 알려 줬어 🤖"]),
      egg("ap_bear", [31.8, 7.2, 40], ["🧸", "✈️"], ["면세점 곰돌이! 승무원 스카프 했네 🧸"]),
      egg("ap_choco", [27.8, 7.2, 24], ["🍫", "🎁"], ["초콜릿이 산더미야 🍫", "할머니 선물로 하나 살까 🎁"]),
      egg("ap_cart", [10.6, 14.0, 30], ["🧳", "🛞"], ["누가 캐리어를 두고 갔네 🧳"]),
      egg("ap_plane", [17, -3, 60], ["✈️", "😲"], ["비행기가 진짜 크다!! ✈️", "바퀴가 쏙 들어가는 거 봤어? 😲"])];
    buildOutside(); buildShell(); buildLeft(); buildMid(); buildRight(); buildDynamic();
    const RR = KIT.R; if(document.fonts && !document.fonts.check(`40px ${K.FONT}`)) document.fonts.load(`40px ${K.FONT}`).then(() => { if(RR && RR.atlas) RR.atlas.paint(!!RR.dark); }).catch(() => {});
  },
  init(KIT){ LG.forEach(g => g.dispose()); LG.length = 0; },
  tick(KIT, now, t, dt){ T.boxTick(KIT); animate(KIT.clock ? KIT.clock() : now, Math.min(0.05, dt || 0.016)); },
  theme(KIT, dark){ if(W && T) T.recolor(dark); },
};
export default def;
