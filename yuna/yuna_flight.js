/* 유나 게임 비행 장면 (2026-12-01 감독님 "비행하는거 너무 장난같은디 좀 더 화려하게 안되나")
   글자 점선 대신 영화처럼 네 컷: 이륙(활주로) → 구름 위 → 구름 속(이때 게임이 층을 바꿈) → 도착(그 도시 풍경 + 입국 도장)
   - 캔버스 2D 한 장. 3D 엔진은 안 건드림. 층을 읽는 동안은 구름 속 화면으로 가려서 끊기는 게 안 보임
   - flightScene(host, {from, to, title, who, snd, onMid, onDone}) → {ready(), close(), skip()}
     from · to = "seoul" | "tokyo" | "ny".  onMid = 구름이 화면을 다 덮은 순간(층 바꾸기),  ready() = 새 층이 준비됨,  onDone = 장면 끝 */
const L = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = k => k * k * (3 - 2 * k), eOut = k => 1 - (1 - k) ** 3, eBack = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
const hex = h => h[0] === "#" ? [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] : h.match(/[\d.]+/g).slice(0, 3).map(Number);   // #RRGGBB 또는 rgb(…)
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(L(v, B[i], cl(k)))).join(",")})`; };
const rgba = (h, a) => { const A = hex(h); return `rgba(${A[0]},${A[1]},${A[2]},${a})`; };
function rng(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const CITY = {seoul:{ko:"서울", flag:"🇰🇷", en:"SEOUL", sub:"KOREA", ink:"#2B63D9"}, tokyo:{ko:"도쿄", flag:"🇯🇵", en:"TOKYO", sub:"JAPAN", ink:"#E0406A"}, ny:{ko:"뉴욕", flag:"🇺🇸", en:"NEW YORK", sub:"U.S.A.", ink:"#2F57C9"}};
const SKY = {day:["#2A86E0", "#74BEF5", "#DDF3FF"], sunset:["#4B4DB6", "#F0839E", "#FFD08A"], dusk:["#2A2A70", "#B25A9C", "#FFAE8A"], night:["#050824", "#131A54", "#3B2F80"], dawn:["#4670D2", "#FFAC9F", "#FFE7A0"]};
const CLOUD = {day:["#FFFFFF", "#9FC6EE"], sunset:["#FFE6D6", "#C97FB2"], dusk:["#F8C9DA", "#7C5CA8"], night:["#7C88D0", "#262D70"], dawn:["#FFF3DE", "#E89BA8"]};
const TONE = {day:{far:"#A9CDEE", mid:"#7AA6D8", near:"#46689E", lit:0, win:"#E6F4FF", water:"#5FA8E6"}, dusk:{far:"#9A72B4", mid:"#5E418C", near:"#30245C", lit:0.5, win:"#FFD98A", water:"#5B3F8E"},
  night:{far:"#232C78", mid:"#131A50", near:"#090E30", lit:0.62, win:"#FFE08A", water:"#0B1040"}, dawn:{far:"#F2B3A6", mid:"#B8718F", near:"#684A80", lit:0.14, win:"#FFF0B8", water:"#D98F9E"}};
const NIGHT = {day:0, sunset:0.25, dusk:0.6, night:1, dawn:0.2};
const LINES = {tokyo:"우와~ 구름이 솜사탕 같아!", ny:"별이 진짜 많다…! 오로라도 있어 ✨", seoul:"해 뜬다! 집에 거의 다 왔어 🌅"};

/* ---------- 비행기 (오른쪽을 봄, 길이 약 204 · 바퀴 바닥 y=26) ---------- */
function heart(c, x, y, r){ c.beginPath(); c.moveTo(x, y + r * 0.9); c.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.75, y - r * 1.2, x, y - r * 0.35); c.bezierCurveTo(x + r * 0.75, y - r * 1.2, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); c.fill(); }
function poly(c, p){ c.beginPath(); c.moveTo(p[0], p[1]); for(let k = 2; k < p.length; k += 2) c.lineTo(p[k], p[k + 1]); c.closePath(); c.fill(); }
function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function fuselage(c){ c.beginPath(); c.moveTo(-103, -6); c.bezierCurveTo(-80, -13, -40, -14, 40, -14); c.bezierCurveTo(70, -14, 92, -9, 101, 1); c.bezierCurveTo(96, 9, 80, 13, 60, 13); c.lineTo(-30, 13); c.bezierCurveTo(-65, 12, -90, 4, -103, -6); c.closePath(); }
export function plane(c, x, y, s, rot, o = {}){
  const n = o.night || 0, gear = o.gear || 0, tt = o.t || 0;
  const lg = (x0, y0, x1, y1, a, b) => { const q = c.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  const PK1 = mix("#FF93BC", "#C9689F", n), PK2 = mix("#FF5C9A", "#9A3F84", n);
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = mix("#B7C3D7", "#444E80", n); poly(c, [8, -4, -30, -40, -44, -40, -16, -2]); poly(c, [-76, -9, -93, -25, -101, -25, -90, -7]);   // 건너편 날개 · 꼬리날개
  if(gear > 0){ const d = 9 * gear; c.strokeStyle = mix("#8C97AD", "#3B4470", n); c.lineWidth = 2.2; c.lineCap = "round";
    c.beginPath(); c.moveTo(62, 12); c.lineTo(62, 13 + d); c.moveTo(-8, 12); c.lineTo(-8, 13 + d); c.stroke();
    c.fillStyle = "#232838"; for(const [wx, wr] of [[62, 3.4], [-11.5, 4], [-4.5, 4]]){ c.beginPath(); c.arc(wx, 13 + d + (wr === 4 ? 0 : 0.6), wr * gear, 0, 7); c.fill(); }
    c.fillStyle = "#9AA4B8"; for(const wx of [62, -11.5, -4.5]){ c.beginPath(); c.arc(wx, 13 + d, 1.3 * gear, 0, 7); c.fill(); } }
  c.fillStyle = lg(-104, -53, -66, -10, PK1, PK2);   // 꼬리 (분홍 + 하얀 하트)
  c.beginPath(); c.moveTo(-60, -11); c.lineTo(-87, -50); c.quadraticCurveTo(-89, -53, -94, -53); c.lineTo(-104, -53); c.quadraticCurveTo(-100, -30, -92, -8); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,255,255,.95)"; heart(c, -89, -33, 5.2);
  fuselage(c); c.fillStyle = lg(0, -14, 0, 13, mix("#FFFFFF", "#B3BEE2", n), mix("#C9D5E8", "#59659A", n)); c.fill();
  c.save(); fuselage(c); c.clip();   // 배 쪽 분홍 띠가 꼬리까지 올라감
  c.fillStyle = lg(-103, 0, 101, 0, PK2, PK1); c.beginPath(); c.moveTo(101, 3); c.bezierCurveTo(70, 11, 20, 7.5, -30, 9); c.bezierCurveTo(-62, 9.5, -86, -1, -103, -9); c.lineTo(-103, 15); c.lineTo(101, 15); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.moveTo(101, 1.6); c.bezierCurveTo(70, 9.6, 20, 6.1, -30, 7.6); c.bezierCurveTo(-62, 8.1, -86, -2.4, -103, -10.4); c.lineTo(-103, -9); c.bezierCurveTo(-86, -1, -62, 9.5, -30, 9); c.bezierCurveTo(20, 7.5, 70, 11, 101, 3); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(10, -11.5, 78, 1.6, 0, 0, 7); c.fill();   // 등 위 빛
  c.restore();
  c.fillStyle = n > 0.45 ? "#FFE7A3" : "#2B3C62"; if(n > 0.45){ c.shadowColor = "#FFD070"; c.shadowBlur = 5 * s; }   // 창문 (밤엔 불 켜짐)
  for(let wx = -56; wx <= 62; wx += 7.6){ if(Math.abs(wx - 22) < 3) continue; rr(c, wx, -8.4, 4, 5, 1.6); c.fill(); }
  c.shadowBlur = 0;
  c.strokeStyle = "rgba(40,55,90,.22)"; c.lineWidth = 0.7; rr(c, 66.5, -9.5, 5.5, 13, 1.5); c.stroke(); rr(c, -66, -9, 5.5, 12.5, 1.5); c.stroke();
  c.fillStyle = "#1F2C4A"; poly(c, [72, -11.2, 84, -9, 92.5, -4.6, 79, -5]); c.fillStyle = "rgba(255,255,255,.35)"; poly(c, [75, -10.2, 82, -8.8, 85, -7.4, 78, -8]);   // 조종석
  c.fillStyle = PK2; c.font = "800 6.2px Pretendard, 'Apple SD Gothic Neo', system-ui, sans-serif"; c.textBaseline = "alphabetic"; c.textAlign = "left"; c.fillText("CREYONG AIR", -4, 4.6);
  c.fillStyle = lg(-100, 0, -72, 16, mix("#F1F4F9", "#8C97C6", n), mix("#B4C0D4", "#4A548A", n)); poly(c, [-72, 1, -92, 15, -101, 15, -88, 1]);   // 이쪽 꼬리날개
  c.fillStyle = mix("#C9D3E2", "#59649A", n); poly(c, [-3, 11, 8, 11, 4, 19, -7, 19]);   // 엔진
  rr(c, -13, 16.5, 27, 12.5, 6.2); c.fillStyle = lg(0, 16, 0, 29, mix("#FBFCFE", "#A6B1DA", n), mix("#B3BFD4", "#4B558C", n)); c.fill();
  c.fillStyle = PK2; c.fillRect(-4, 16.7, 3.2, 12.1);
  c.fillStyle = "#2B3554"; c.beginPath(); c.ellipse(12.4, 22.8, 2.5, 5.6, 0, 0, 7); c.fill(); c.fillStyle = "#6F7C9E"; c.beginPath(); c.ellipse(12.2, 22.8, 1.1, 3, 0, 0, 7); c.fill();
  c.fillStyle = lg(16, 5, -40, 46, mix("#F4F7FB", "#98A3D0", n), mix("#A7B4CB", "#465086", n)); poly(c, [18, 5, -30, 46, -46, 46, -22, 7]);   // 이쪽 날개
  c.fillStyle = "rgba(255,255,255,.6)"; poly(c, [18, 5, -30, 46, -32.5, 46, 14, 5.6]);
  c.fillStyle = PK2; poly(c, [-30, 46, -46, 46, -50.5, 37, -44.5, 37]);
  if((tt * 1.3) % 1 < 0.1){ c.fillStyle = "#FFFFFF"; c.shadowColor = "#FFFFFF"; c.shadowBlur = 14 * s; c.beginPath(); c.arc(-47, 44, 2.2, 0, 7); c.fill(); c.shadowBlur = 0; }   // 날개 끝 번쩍
  if((tt * 1.3 + 0.5) % 1 < 0.14){ c.fillStyle = "#FF4D5E"; c.shadowColor = "#FF4D5E"; c.shadowBlur = 12 * s; c.beginPath(); c.arc(0, -14.5, 1.8, 0, 7); c.fill(); c.shadowBlur = 0; }
  c.restore();
}

/* ---------- 장면 ---------- */
export function flightScene(host, o = {}){
  const from = CITY[o.from] ? o.from : "seoul", to = CITY[o.to] ? o.to : "tokyo";
  const TOD = from === "seoul" ? (to === "ny" ? ["day", "sunset", "night", "night"] : ["day", "day", "sunset", "dusk"]) : [from === "ny" ? "night" : "dusk", "night", "dawn", "dawn"];   // 출발 · 구름 위 처음 · 구름 위 끝 · 도착
  const el = document.createElement("div"); el.className = "yg-flight";
  el.innerHTML = `<style>.yg-flight{position:absolute;inset:0;z-index:70;pointer-events:auto;background:#0B1030;opacity:0;transition:opacity .3s;touch-action:none;-webkit-user-select:none;user-select:none;overflow:hidden}
.yg-flight.on{opacity:1}.yg-flight canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.yg-flight button{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(7px,env(safe-area-inset-top));border:1px solid rgba(255,255,255,.38);background:rgba(255,255,255,.12);color:#FFF;font:700 12.5px/1 inherit;font-family:inherit;letter-spacing:.02em;padding:8px 12px;border-radius:999px;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.yg-flight button:active{background:rgba(255,255,255,.28)}</style><canvas></canvas><button type="button" aria-label="비행 장면 건너뛰기">건너뛰기 ▸▸</button>`;
  host.append(el);
  const can = el.querySelector("canvas"), c = can.getContext("2d"), FONT = getComputedStyle(host).fontFamily || "system-ui, sans-serif";
  let W = 2, H = 2, dpr = 1, u = 4, hb = 40, A = null;   // A = 미리 그려 둔 그림들
  const spr = (w, h, fn) => { const s = document.createElement("canvas"); s.width = Math.max(2, Math.ceil(w * dpr)); s.height = Math.max(2, Math.ceil(h * dpr)); const x = s.getContext("2d"); x.scale(dpr, dpr); fn(x, w, h); s.w = w; s.h = h; return s; };
  const img = (s, x, y, w = s.w, h = s.h) => c.drawImage(s, x, y, w, h);

  /* 구름 한 덩이 · 구름 바다 띠 (같은 씨앗이면 모양이 같아 색만 바꿔 겹칠 수 있음) */
  const tint = (x, w, h, a, b) => { x.shadowBlur = 0; x.globalCompositeOperation = "source-atop"; const g = x.createLinearGradient(0, h * 0.1, 0, h * 0.95); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = "source-over"; };
  function cloud(seed, w, h, [a, b]){ const R = rng(seed); return spr(w, h, x => { x.fillStyle = "#fff"; x.shadowColor = "#fff"; x.shadowBlur = h * 0.07 * dpr; const n = 6 + (R() * 4 | 0);
    for(let k = 0; k < n; k++){ const q = k / (n - 1), r = h * (0.17 + 0.2 * R()) * (1 - Math.abs(q - 0.5) * 0.95), cx = w * (0.2 + 0.6 * q) + (R() - 0.5) * w * 0.05; x.beginPath(); x.arc(cx, h * 0.66 - r * (0.55 + 0.4 * R()), r, 0, 7); x.fill(); }
    x.beginPath(); x.ellipse(w / 2, h * 0.7, w * 0.4, h * 0.15, 0, 0, 7); x.fill(); tint(x, w, h, a, b); }); }
  function sea(seed, tw, h, bump, [a, b]){ const R = rng(seed); return spr(tw, h, x => { x.fillStyle = "#fff"; x.shadowColor = "#fff"; x.shadowBlur = bump * 0.22 * dpr; let px = 0;
    while(px < tw){ const r = bump * (0.55 + R() * 0.8), y = bump * 1.55 + (R() - 0.5) * bump * 0.5; for(const d of [-tw, 0, tw]){ x.beginPath(); x.arc(px + d, y, r, 0, 7); x.fill(); } px += r * (0.75 + R() * 0.5); }
    x.shadowBlur = 0; x.fillRect(0, bump * 1.55, tw, h); tint(x, tw, h, a, b); }); }

  /* 도시 풍경: 먼 산 · 건물 · 앞쪽 명소 세 겹 (바닥이 그림 아래 끝) */
  function cityArt(city, tod, lw, lh){ const tn = TONE[tod], R = rng(city.length * 977 + tod.length * 131), B = lh, lit = tn.lit, U = u;
    const wins = (x, bx, bw, bh, g = U * 1.05) => { if(bw < g * 1.6 || bh < g * 2) return; const cols = Math.floor((bw - g * 0.5) / g), rows = Math.floor((bh - g * 0.8) / g), ox = bx + (bw - cols * g) / 2 + g * 0.22;
      for(let r0 = 0; r0 < rows; r0++) for(let q = 0; q < cols; q++){ const on = R() < (lit || 0.38); if(!on) continue; x.globalAlpha = lit ? 0.55 + R() * 0.45 : 0.22; x.fillStyle = lit && R() < 0.12 ? "#FFF6D8" : tn.win; x.fillRect(ox + q * g, B - bh + g * 0.6 + r0 * g, g * 0.5, g * 0.56); } x.globalAlpha = 1; };
    const box = (x, bx, bw, bh, col, win = true) => { x.fillStyle = col; x.fillRect(bx, B - bh, bw, bh + 2); if(win) wins(x, bx, bw, bh); };
    const town = (x, col, lo, hi, skip = []) => { let px = -U * 2; while(px < lw){ const bw = U * (3.2 + R() * 5), bh = U * (lo + R() * (hi - lo)); if(!skip.some(([a, b]) => px + bw > a && px < b)){ box(x, px, bw, bh, col);
          if(R() < 0.3){ x.fillStyle = col; x.fillRect(px + bw * 0.3, B - bh - U * 1.4, bw * 0.4, U * 1.5); if(R() < 0.5) x.fillRect(px + bw * 0.48, B - bh - U * 4, U * 0.25, U * 3); } } px += bw + U * (R() < 0.25 ? 1.4 : 0.25); } };
    const glow = (x, col, r) => { x.shadowColor = col; x.shadowBlur = r * dpr; };
    const far = spr(lw, lh, x => {
      if(city === "tokyo"){ const fx = lw * 0.3, fh = U * 46, col = mix(tn.far, SKY[tod][1], 0.25);   // 후지산
        const mt = () => { x.beginPath(); x.moveTo(fx - U * 50, B); x.bezierCurveTo(fx - U * 22, B - fh * 0.3, fx - U * 9, B - fh * 0.82, fx - U * 3.4, B - fh); x.lineTo(fx + U * 3.4, B - fh); x.bezierCurveTo(fx + U * 9, B - fh * 0.82, fx + U * 22, B - fh * 0.3, fx + U * 50, B); x.closePath(); };
        mt(); x.fillStyle = col; x.fill(); x.save(); mt(); x.clip(); x.fillStyle = tod === "day" ? "#FFFFFF" : mix("#FFFFFF", SKY[tod][1], 0.22); x.beginPath(); const sy = B - fh * 0.66; x.moveTo(fx - U * 20, B - fh - 2);
        const zz = [-13, 3, -10, -2.5, -7, 3.5, -4, -2, -1, 4, 2.5, -1.5, 5.5, 3.6, 8.5, -2.4, 11, 3, 14, -2]; for(let k = 0; k < zz.length; k += 2) x.lineTo(fx + zz[k] * U, sy + zz[k + 1] * U); x.lineTo(fx + U * 20, B - fh - 2); x.closePath(); x.fill(); x.restore(); }
      const ridge = (base, amp, col, st) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, B); let px = 0, y = base; while(px <= lw + st){ x.lineTo(px, B - y * U); px += U * st * (0.6 + R() * 0.8); y = cl(y + (R() - 0.5) * amp, base * 0.45, base * 1.7); } x.lineTo(lw, B); x.closePath(); x.fill(); };
      if(city === "seoul"){ ridge(17, 9, mix(tn.far, SKY[tod][2], 0.35), 4.5); ridge(11, 5, tn.far, 3.5); }
      else if(city === "tokyo") ridge(5, 2.5, tn.far, 5);
      else { x.fillStyle = tn.far; let px = 0; while(px < lw){ const bw = U * (2.5 + R() * 4), bh = U * (7 + R() * 16); x.fillRect(px, B - bh, bw, bh); px += bw + U * 0.2; } }
    });
    const mid = spr(lw, lh, x => {
      if(city === "seoul"){ let px = 0; while(px < lw){ if(R() < 0.55){ const n = 3 + (R() * 3 | 0), bh = U * (11 + R() * 6); for(let k = 0; k < n; k++){ box(x, px, U * 3, bh, tn.mid); px += U * 3.7; } px += U * 1.5; } else { const bw = U * (4 + R() * 4); box(x, px, bw, U * (13 + R() * 14), tn.mid); px += bw + U * 0.6; } }
        const lx = lw * 0.6, lh2 = U * 50; x.fillStyle = mix(tn.mid, tn.near, 0.35); x.beginPath(); x.moveTo(lx - U * 2.9, B); x.quadraticCurveTo(lx - U * 2.2, B - lh2 * 0.6, lx - U * 0.5, B - lh2); x.lineTo(lx + U * 0.25, B - lh2 * 0.965); x.quadraticCurveTo(lx + U * 2.2, B - lh2 * 0.6, lx + U * 2.9, B); x.closePath(); x.fill();   // 롯데타워
        x.strokeStyle = rgba(tn.win, lit ? 0.75 : 0.4); x.lineWidth = U * 0.22; x.beginPath(); x.moveTo(lx, B - lh2 * 0.94); x.lineTo(lx, B - U * 2); x.stroke(); if(lit){ x.fillStyle = "#FFF"; glow(x, "#FFF", 8); x.beginPath(); x.arc(lx - U * 0.4, B - lh2, U * 0.4, 0, 7); x.fill(); x.shadowBlur = 0; } }
      else if(city === "tokyo"){ town(x, tn.mid, 9, 24); const sx = lw * 0.68, sh = U * 54; x.fillStyle = mix(tn.mid, tn.near, 0.3); poly(x, [sx - U * 1.9, B, sx - U * 0.55, B - sh * 0.78, sx + U * 0.55, B - sh * 0.78, sx + U * 1.9, B]);   // 스카이트리
        rr(x, sx - U * 1.7, B - sh * 0.7, U * 3.4, U * 1.7, U * 0.6); x.fill(); rr(x, sx - U * 1.2, B - sh * 0.79, U * 2.4, U * 1.3, U * 0.5); x.fill(); x.fillRect(sx - U * 0.2, B - sh, U * 0.4, sh * 0.24);
        if(lit){ x.fillStyle = "#BFE6FF"; glow(x, "#8FD0FF", 7); x.fillRect(sx - U * 1.6, B - sh * 0.685, U * 3.2, U * 0.35); x.fillRect(sx - U * 1.1, B - sh * 0.775, U * 2.2, U * 0.3); x.shadowBlur = 0; } }
      else { const em = lw * 0.52, ch = lw * 0.66, wt = lw * 0.36; town(x, tn.mid, 13, 34, [[em - U * 6, em + U * 6], [ch - U * 4, ch + U * 4], [wt - U * 5, wt + U * 5]]);
        const dk = mix(tn.mid, tn.near, 0.4);
        for(const [bw, bh] of [[10, 31], [7, 40], [4.4, 45], [1.8, 49]]) box(x, em - U * bw / 2, U * bw, U * bh, dk, bw > 4); x.fillStyle = dk; x.fillRect(em - U * 0.22, B - U * 57, U * 0.44, U * 9);   // 엠파이어 스테이트
        if(lit){ glow(x, "#FF7AAE", 9); x.fillStyle = "#FF8FBC"; x.fillRect(em - U * 2.2, B - U * 45.4, U * 4.4, U * 0.7); x.fillStyle = "#FFF"; x.fillRect(em - U * 0.9, B - U * 49.3, U * 1.8, U * 0.6); x.shadowBlur = 0; }
        box(x, ch - U * 2.6, U * 5.2, U * 33, dk); x.fillStyle = dk; for(let k = 0; k < 6; k++){ const r = U * (2.6 - k * 0.42); x.beginPath(); x.arc(ch, B - U * (33 + k * 1.7), r, Math.PI, 0); x.fill(); } x.fillRect(ch - U * 0.16, B - U * 50, U * 0.32, U * 8);   // 크라이슬러
        if(lit){ x.strokeStyle = "#FFE9A8"; x.lineWidth = U * 0.22; glow(x, "#FFD070", 6); for(let k = 0; k < 5; k++){ x.beginPath(); x.arc(ch, B - U * (33 + k * 1.7), U * (2.2 - k * 0.42), Math.PI * 1.08, -Math.PI * 0.08); x.stroke(); } x.shadowBlur = 0; }
        x.fillStyle = dk; poly(x, [wt - U * 3.4, B, wt - U * 2, B - U * 44, wt + U * 2, B - U * 44, wt + U * 3.4, B]); x.fillRect(wt - U * 0.18, B - U * 53, U * 0.36, U * 9.5);   // 원 월드 트레이드
        x.fillStyle = rgba(lit ? "#9FB2F0" : "#FFFFFF", lit ? 0.3 : 0.22); poly(x, [wt - U * 3.4, B, wt - U * 2, B - U * 44, wt, B - U * 44, wt + U * 3.4, B, wt, B - U * 3]); }
    });
    const near = spr(lw, lh, x => {
      if(city === "seoul"){ const nx = lw * 0.33, hill = mix(tn.near, "#2F7A5C", tod === "day" ? 0.55 : 0.2); x.fillStyle = hill; x.beginPath(); x.ellipse(nx + U * 3, B + U * 2, U * 38, U * 17, 0, Math.PI, 0); x.fill();   // 남산 + 서울타워
        const top = B - U * 14.6, body = tod === "night" || tod === "dusk" ? "#DCE3F5" : mix("#F4F6FA", tn.near, 0.25); x.fillStyle = body; poly(x, [nx - U * 0.95, top + 1, nx - U * 0.6, top - U * 13, nx + U * 0.6, top - U * 13, nx + U * 0.95, top + 1]);
        if(lit) glow(x, "#9FD6FF", 10); rr(x, nx - U * 2.3, top - U * 15.6, U * 4.6, U * 2.7, U * 1.1); x.fillStyle = lit ? "#BFE4FF" : mix("#C9D3E4", tn.near, 0.2); x.fill(); x.shadowBlur = 0; x.fillStyle = body; rr(x, nx - U * 1.6, top - U * 16.7, U * 3.2, U * 1.2, U * 0.5); x.fill();
        for(let k = 0; k < 6; k++){ x.fillStyle = k % 2 ? "#FFFFFF" : "#F0524F"; x.fillRect(nx - U * 0.22, top - U * (18.3 + k * 1.5), U * 0.44, U * 1.55); }
        const roof = (rx, w, h) => { x.fillStyle = tn.near; x.beginPath(); x.moveTo(rx - w * 0.62, B - h * 0.5); x.quadraticCurveTo(rx - w * 0.4, B - h * 0.62, rx - w * 0.3, B - h); x.lineTo(rx + w * 0.3, B - h); x.quadraticCurveTo(rx + w * 0.4, B - h * 0.62, rx + w * 0.62, B - h * 0.5); x.quadraticCurveTo(rx + w * 0.5, B - h * 0.42, rx + w * 0.44, B - h * 0.44); x.lineTo(rx + w * 0.44, B + 2); x.lineTo(rx - w * 0.44, B + 2); x.lineTo(rx - w * 0.44, B - h * 0.44); x.quadraticCurveTo(rx - w * 0.5, B - h * 0.42, rx - w * 0.62, B - h * 0.5); x.closePath(); x.fill();
          x.fillStyle = mix(tn.near, "#B8443C", 0.5); for(let k = -2; k <= 2; k++) x.fillRect(rx + k * w * 0.19 - U * 0.3, B - h * 0.44, U * 0.6, h * 0.46); };
        roof(lw * 0.84, U * 20, U * 9); roof(lw * 0.07, U * 14, U * 6.5);   // 한옥 지붕
        x.fillStyle = hill; for(let px = lw * 0.52; px < lw * 0.72; px += U * 2.6){ x.beginPath(); x.arc(px, B - U * 1.6, U * (1.5 + R() * 0.9), 0, 7); x.fill(); } }
      else if(city === "tokyo"){ const tx = lw * 0.5, th = U * 44, red = tod === "day" ? "#FF5B3A" : "#FF6A45";   // 도쿄타워
        if(lit) glow(x, "#FF8A4A", 14); x.fillStyle = red; x.beginPath(); x.moveTo(tx - U * 8.4, B + 2); x.quadraticCurveTo(tx - U * 2.4, B - th * 0.42, tx - U * 0.5, B - th * 0.86); x.lineTo(tx + U * 0.5, B - th * 0.86); x.quadraticCurveTo(tx + U * 2.4, B - th * 0.42, tx + U * 8.4, B + 2); x.closePath(); x.fill(); x.fillRect(tx - U * 0.2, B - th, U * 0.4, th * 0.16); x.shadowBlur = 0;
        x.globalCompositeOperation = "destination-out"; x.beginPath(); x.moveTo(tx - U * 5.2, B + 3); x.quadraticCurveTo(tx, B - th * 0.4, tx + U * 5.2, B + 3); x.closePath(); x.fill(); x.globalCompositeOperation = "source-over";
        x.fillStyle = "#FFF"; for(const [h0, hw] of [[0.2, 4.6], [0.48, 2.3], [0.68, 1.3]]) x.fillRect(tx - U * hw, B - th * h0, U * hw * 2, U * 0.75);
        x.fillStyle = lit ? "#FFE9B8" : "#FFF"; if(lit) glow(x, "#FFD070", 8); rr(x, tx - U * 3.3, B - th * 0.345, U * 6.6, U * 2.1, U * 0.3); x.fill(); rr(x, tx - U * 1.4, B - th * 0.6, U * 2.8, U * 1.3, U * 0.3); x.fill(); x.shadowBlur = 0;
        const px0 = lw * 0.17, dk = mix(tn.near, "#8E2F3C", tod === "day" ? 0.75 : 0.3);   // 오층탑
        for(let k = 0; k < 5; k++){ const y = B - U * (3 + k * 4.4), w = U * (6.4 - k * 0.85); x.fillStyle = mix(dk, "#F6E7D0", tod === "day" ? 0.7 : 0.25); x.fillRect(px0 - w * 0.42, y - U * 1.2, w * 0.84, U * 3.2);
          x.fillStyle = dk; x.beginPath(); x.moveTo(px0 - w * 1.05, y - U * 1.0); x.quadraticCurveTo(px0 - w * 0.6, y - U * 1.5, px0 - w * 0.4, y - U * 2.7); x.lineTo(px0 + w * 0.4, y - U * 2.7); x.quadraticCurveTo(px0 + w * 0.6, y - U * 1.5, px0 + w * 1.05, y - U * 1.0); x.closePath(); x.fill(); }
        x.fillStyle = dk; x.fillRect(px0 - U * 0.16, B - U * 28, U * 0.32, U * 6); x.fillRect(px0 - U * 3, B - U * 3, U * 6, U * 3.2);
        const gx = lw * 0.84, tr = tod === "day" ? "#E9453B" : mix("#E9453B", tn.near, 0.35); x.fillStyle = tr;   // 도리이
        x.fillRect(gx - U * 4.2, B - U * 9, U * 1, U * 9.2); x.fillRect(gx + U * 3.2, B - U * 9, U * 1, U * 9.2); x.fillRect(gx - U * 5, B - U * 7.4, U * 10, U * 0.9);
        x.beginPath(); x.moveTo(gx - U * 6.6, B - U * 10.6); x.quadraticCurveTo(gx, B - U * 9.4, gx + U * 6.6, B - U * 10.6); x.lineTo(gx + U * 6.2, B - U * 9); x.quadraticCurveTo(gx, B - U * 8.1, gx - U * 6.2, B - U * 9); x.closePath(); x.fill();
        for(const sx of [0.3, 0.37, 0.64, 0.7, 0.95, 0.04]){ const bx = lw * sx, hh = U * (5 + R() * 2.5); x.fillStyle = mix("#6B4534", tn.near, 0.5); x.fillRect(bx - U * 0.3, B - hh, U * 0.6, hh + 1);   // 벚나무
          for(let k = 0; k < 9; k++){ x.fillStyle = mix(R() < 0.5 ? "#FFB7D0" : "#FF9CC2", tn.near, tod === "day" ? 0 : 0.22); x.beginPath(); x.arc(bx + (R() - 0.5) * U * 5, B - hh - U * (0.4 + R() * 2.6), U * (1.3 + R() * 1.1), 0, 7); x.fill(); } } }
      else { const sx = lw * 0.19, gr = tod === "day" ? "#74C9B0" : mix("#74C9B0", tn.near, tod === "night" ? 0.25 : 0.4), st = mix(tn.near, "#B9B2A6", tod === "day" ? 0.6 : 0.22);   // 자유의 여신상
        x.fillStyle = st; poly(x, [sx - U * 9, B + 2, sx - U * 7.6, B - U * 2.2, sx + U * 7.6, B - U * 2.2, sx + U * 9, B + 2]); x.fillRect(sx - U * 4.6, B - U * 5, U * 9.2, U * 3); poly(x, [sx - U * 3.3, B - U * 5, sx - U * 2.7, B - U * 13.4, sx + U * 2.7, B - U * 13.4, sx + U * 3.3, B - U * 5]); x.fillRect(sx - U * 3.3, B - U * 14.3, U * 6.6, U * 1);
        const y0 = B - U * 14.3; if(lit) glow(x, "#9FE8D0", 8); x.fillStyle = gr; x.beginPath(); x.moveTo(sx - U * 2.7, y0); x.quadraticCurveTo(sx - U * 2.2, y0 - U * 7, sx - U * 1.6, y0 - U * 12.4); x.lineTo(sx + U * 1.7, y0 - U * 12.4); x.quadraticCurveTo(sx + U * 2.4, y0 - U * 7, sx + U * 2.8, y0); x.closePath(); x.fill();
        x.beginPath(); x.arc(sx + U * 0.1, y0 - U * 14, U * 1.2, 0, 7); x.fill(); x.fillRect(sx - U * 0.5, y0 - U * 13.2, U * 1.2, U * 1.2);
        x.strokeStyle = gr; x.lineCap = "round"; x.lineWidth = U * 0.34; for(let k = 0; k < 7; k++){ const a = -Math.PI * (0.12 + 0.76 * k / 6); x.beginPath(); x.moveTo(sx + U * 0.1 + Math.cos(a) * U * 1.1, y0 - U * 14.4 + Math.sin(a) * U * 1.1); x.lineTo(sx + U * 0.1 + Math.cos(a) * U * 2.6, y0 - U * 14.4 + Math.sin(a) * U * 2.6); x.stroke(); }
        x.lineWidth = U * 1.25; x.beginPath(); x.moveTo(sx - U * 1.3, y0 - U * 11.6); x.lineTo(sx - U * 3.1, y0 - U * 17.6); x.stroke(); x.shadowBlur = 0;   // 횃불 든 팔
        poly(x, [sx - U * 3.9, y0 - U * 18.6, sx - U * 2.3, y0 - U * 18.6, sx - U * 2.7, y0 - U * 17.4, sx - U * 3.5, y0 - U * 17.4]);
        x.fillStyle = mix(gr, "#3F8F7B", 0.35); poly(x, [sx + U * 1.3, y0 - U * 10.6, sx + U * 3.3, y0 - U * 9.8, sx + U * 2.9, y0 - U * 6.2, sx + U * 0.9, y0 - U * 7]);   // 책
        x.fillStyle = "#FFD35A"; glow(x, "#FFB02E", 14); x.beginPath(); x.moveTo(sx - U * 3.1, y0 - U * 21.4); x.quadraticCurveTo(sx - U * 4.3, y0 - U * 19.4, sx - U * 3.1, y0 - U * 18.6); x.quadraticCurveTo(sx - U * 1.9, y0 - U * 19.4, sx - U * 3.1, y0 - U * 21.4); x.fill(); x.shadowBlur = 0;
        const b0 = lw * 0.62, b1 = lw * 0.86, dk = mix(tn.near, "#8A6A58", tod === "day" ? 0.5 : 0.15), dy = B - U * 6.5;   // 브루클린 다리
        x.strokeStyle = dk; x.lineWidth = U * 0.3; const cab = (xa, xb, sag) => { x.beginPath(); x.moveTo(xa, B - U * 17.5); x.quadraticCurveTo((xa + xb) / 2, dy + sag, xb, B - U * 17.5); x.stroke(); for(let k = 1; k < 12; k++){ const q = k / 12, cx = L(xa, xb, q), cy = (1 - q) * (1 - q) * (B - U * 17.5) + 2 * q * (1 - q) * (dy + sag) + q * q * (B - U * 17.5); x.globalAlpha = 0.55; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, dy); x.stroke(); x.globalAlpha = 1; } };
        cab(b0, b1, -U * 4); cab(b0 - (b1 - b0), b0, -U * 4); cab(b1, b1 + (b1 - b0), -U * 4);
        x.fillStyle = dk; x.fillRect(0.5 * lw, dy, lw, U * 1); for(const bx of [b0, b1]){ x.fillRect(bx - U * 2.3, B - U * 18.5, U * 4.6, U * 19); x.globalCompositeOperation = "destination-out"; for(const d of [-1, 1]){ x.beginPath(); x.moveTo(bx + d * U * 1.05 - U * 0.65, dy - U * 0.2); x.lineTo(bx + d * U * 1.05 - U * 0.65, B - U * 13.5); x.quadraticCurveTo(bx + d * U * 1.05, B - U * 16, bx + d * U * 1.05 + U * 0.65, B - U * 13.5); x.lineTo(bx + d * U * 1.05 + U * 0.65, dy - U * 0.2); x.closePath(); x.fill(); } x.globalCompositeOperation = "source-over"; }
        if(lit){ x.fillStyle = "#FFE9A8"; glow(x, "#FFD070", 5); for(let px = 0.5 * lw; px < lw; px += U * 2.2){ x.beginPath(); x.arc(px, dy - U * 0.3, U * 0.2, 0, 7); x.fill(); } x.shadowBlur = 0; } }
    });
    return [far, mid, near];
  }

  /* 입국 도장 */
  function stamp(city, R0){ const C = CITY[city], d = new Date(), date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`, R = rng(city.length * 31 + 7);
    return spr(R0 * 2.2, R0 * 2.2, x => { const m = R0 * 1.1; x.translate(m, m); x.strokeStyle = x.fillStyle = C.ink; x.lineWidth = R0 * 0.075; x.beginPath(); x.arc(0, 0, R0 * 0.95, 0, 7); x.stroke(); x.lineWidth = R0 * 0.025; x.beginPath(); x.arc(0, 0, R0 * 0.84, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, R0 * 0.56, 0, 7); x.stroke();
      const arc = (txt, rad, mid0, size, flip) => { x.font = `800 ${size}px ${FONT}`; x.textAlign = "center"; x.textBaseline = "middle"; const ws = [...txt].map(ch => x.measureText(ch).width + size * 0.14), tot = ws.reduce((a, b) => a + b, 0); let a = mid0 - (flip ? -1 : 1) * tot / rad / 2;
        [...txt].forEach((ch, k) => { const da = ws[k] / rad; a += (flip ? -1 : 1) * da / 2; x.save(); x.rotate(a); x.translate(0, flip ? rad : -rad); if(flip) x.rotate(Math.PI); x.rotate(flip ? Math.PI : 0); x.fillText(ch, 0, 0); x.restore(); a += (flip ? -1 : 1) * da / 2; }); };
      arc(`${C.sub}  ★  ARRIVED`, R0 * 0.7, 0, R0 * 0.155, false); arc(date, R0 * 0.7, 0, R0 * 0.15, true);
      let fs = R0 * 0.34; x.font = `900 ${fs}px ${FONT}`; const tw = x.measureText(C.en).width; if(tw > R0 * 0.98){ fs *= R0 * 0.98 / tw; x.font = `900 ${fs}px ${FONT}`; } x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(C.en, 0, -R0 * 0.02);
      x.font = `800 ${R0 * 0.1}px ${FONT}`; x.fillText("CREYONG AIR", 0, R0 * 0.3); x.fillText("★ ★ ★", 0, -R0 * 0.32);
      x.globalCompositeOperation = "destination-out"; for(let k = 0; k < 260; k++){ x.globalAlpha = 0.25 + R() * 0.6; x.beginPath(); x.arc((R() - 0.5) * R0 * 2, (R() - 0.5) * R0 * 2, R0 * (0.004 + R() * 0.014), 0, 7); x.fill(); } }); }

  const R0 = rng(20261201), stars = Array.from({length:110}, () => ({x:R0(), y:R0() * 0.8, r:0.5 + R0() * 1.3, p:R0() * 7, s:0.6 + R0() * 2})), wisps = Array.from({length:7}, () => ({y:R0(), s:0.8 + R0() * 1.2, p:R0(), v:1.1 + R0() * 0.9, a:0.25 + R0() * 0.35}));
  const petals = Array.from({length:44}, () => ({x:R0(), y:R0(), s:0.6 + R0() * 0.9, p:R0() * 7, v:0.5 + R0() * 0.7, d:R0() - 0.3})), birds = Array.from({length:8}, (_, k) => ({dx:-k * 0.045 - R0() * 0.02, dy:(k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.016 + R0() * 0.006, p:R0() * 7}));
  const FW_COL = ["#FF7AAE", "#FFD35A", "#7FE3FF", "#B79CFF", "#FF9A5A", "#8CF0B4"], bursts = Array.from({length:9}, (_, k) => ({t:0.25 + k * 0.42 + R0() * 0.2, x:0.12 + R0() * 0.76, y:0.14 + R0() * 0.26, col:FW_COL[k % FW_COL.length], n:26 + (R0() * 12 | 0), r:0.75 + R0() * 0.6, sd:R0() * 1000 | 0}));

  function build(){ const r = el.getBoundingClientRect(); W = Math.max(2, r.width); H = Math.max(2, r.height); dpr = Math.min(2, window.devicePixelRatio || 1); can.width = Math.round(W * dpr); can.height = Math.round(H * dpr);
    u = Math.min(W, H * 0.62) / 100; hb = Math.round(cl(H * 0.07, 40, 62)); const lw = W * 1.6 + u * 20, lh = u * 62, cw = Math.max(W, 520);
    A = {dep:cityArt(from, TOD[0], lw, lh), arr:cityArt(to, TOD[3], lw, lh), lw, lh,
      cl:[0, 1, 2, 3].map(k => [cloud(11 + k, u * 46, u * 20, CLOUD[TOD[0]]), cloud(11 + k, u * 46, u * 20, CLOUD[TOD[1]]), cloud(11 + k, u * 46, u * 20, CLOUD[TOD[2]]), cloud(11 + k, u * 46, u * 20, CLOUD[TOD[3]])]),
      sea:[[5, 9, 0.5], [6, 13, 0.75], [7, 18, 1]].map(([sd, bp, k]) => ({bp:u * bp, k, a:sea(sd, cw, u * bp * 4.5, u * bp, CLOUD[TOD[1]].map(q => mix(q, SKY[TOD[1]][2], (1 - k) * 0.6))), b:sea(sd, cw, u * bp * 4.5, u * bp, CLOUD[TOD[2]].map(q => mix(q, SKY[TOD[2]][2], (1 - k) * 0.6)))})), cw,
      wipe:[0, 1, 2].map(k => cloud(40 + k, u * 60, u * 26, ["#FFFFFF", mix(CLOUD[TOD[2]][0], CLOUD[TOD[2]][1], 0.4)])),
      stamp:stamp(to, Math.min(150, Math.min(W, H) * 0.19))};
    c.setTransform(dpr, 0, 0, dpr, 0, 0); }
  build(); const onRs = () => { clearTimeout(onRs.t); onRs.t = setTimeout(() => { if(el.isConnected) build(); }, 150); }; addEventListener("resize", onRs);

  /* ---------- 그리기 도구 ---------- */
  const sky = (a, b, k, y1 = H) => { const g = c.createLinearGradient(0, 0, 0, y1); for(let q = 0; q < 3; q++) g.addColorStop(q / 2, mix(SKY[a][q], SKY[b][q], k)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  const glowAt = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  function drawStars(a, t, ymax = 0.8){ if(a <= 0.02) return; c.fillStyle = "#FFF"; for(const s of stars){ if(s.y > ymax) continue; c.globalAlpha = a * (0.45 + 0.55 * Math.sin(t * s.s + s.p) ** 2); c.beginPath(); c.arc(s.x * W, hb + s.y * (H - hb * 2), s.r, 0, 7); c.fill(); } c.globalAlpha = 1; }
  function sun(x, y, r, a, warm = "#FFE7A8"){ if(a <= 0.01) return; c.globalCompositeOperation = "lighter"; glowAt(x, y, r * 7, warm, 0.5 * a); glowAt(x, y, r * 2.6, "#FFFFFF", 0.75 * a); c.globalCompositeOperation = "source-over"; c.fillStyle = rgba("#FFFDF2", a); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function flare(x, y, a){ if(a <= 0.01) return; const cx = W / 2, cy = H / 2; c.globalCompositeOperation = "lighter"; for(const [q, r, col, al] of [[0.45, 2.2, "#FFB8D6", 0.16], [0.9, 4.5, "#9FD8FF", 0.1], [1.25, 1.6, "#FFE08A", 0.2], [1.7, 7, "#C7B4FF", 0.08]]){ c.fillStyle = rgba(col, al * a); c.beginPath(); c.arc(L(x, cx, q), L(y, cy, q), r * u, 0, 7); c.fill(); } c.globalCompositeOperation = "source-over"; }
  function moon(x, y, r, a){ if(a <= 0.01) return; c.globalCompositeOperation = "lighter"; glowAt(x, y, r * 5, "#BFD0FF", 0.3 * a); c.globalCompositeOperation = "source-over"; c.fillStyle = rgba("#FFF8DC", a); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = rgba("#E6D9A8", 0.5 * a); for(const [dx, dy, q] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.16], [0.3, -0.35, 0.1]]){ c.beginPath(); c.arc(x + dx * r, y + dy * r, q * r, 0, 7); c.fill(); } }
  function aurora(a, t){ if(a <= 0.02) return; c.globalCompositeOperation = "lighter"; const st = Math.max(5, W / 90);
    for(const [y0, amp, hgt, col, sp, ph] of [[0.2, 0.05, 0.3, "#5CFFB0", 0.5, 0], [0.13, 0.04, 0.26, "#8E7BFF", 0.36, 2.1], [0.27, 0.035, 0.2, "#4FD6FF", 0.62, 4.2]]){
      for(let x = -st; x < W + st; x += st){ const q = x / W, y = H * (y0 + amp * Math.sin(q * 5.2 + t * sp + ph) + amp * 0.5 * Math.sin(q * 11 - t * sp * 1.6 + ph)), hh = H * hgt * (0.55 + 0.45 * Math.sin(q * 17 + t * 1.3 + ph) ** 2);
        const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.18, rgba(col, 0.2 * a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x, y, st + 1, hh); } }
    c.globalCompositeOperation = "source-over"; }
  function shoot(t, a){ if(a <= 0.02) return; for(const [t0, x0, y0] of [[0.5, 0.75, 0.16], [1.6, 0.4, 0.1]]){ const q = (t - t0) / 0.55; if(q < 0 || q > 1) continue; const x = W * (x0 - q * 0.3), y = H * (y0 + q * 0.14), g = c.createLinearGradient(x, y, x + W * 0.12, y - H * 0.056); g.addColorStop(0, rgba("#FFFFFF", a * Math.sin(q * Math.PI))); g.addColorStop(1, "rgba(255,255,255,0)"); c.strokeStyle = g; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + W * 0.12, y - H * 0.056); c.stroke(); } }
  function layers(art, base, scroll, dy = 0, alpha = 1){ const PAR = [0.18, 0.5, 1]; c.globalAlpha = alpha; art.forEach((s, k) => img(s, -cl(scroll * PAR[k], 0, A.lw - W), base - A.lh + dy * (0.55 + 0.45 * PAR[k]))); c.globalAlpha = 1; }
  function pill(txt, k, y){ if(k <= 0) return; const fs = cl(W * 0.04, 14, 19); c.font = `800 ${fs}px ${FONT}`; const full = `${o.who || "👧"}  ${txt}`, tw = c.measureText(full).width, pw = tw + fs * 2, ph = fs * 2.3, sc = eBack(cl(k * 4)) * cl((1 - k) * 8 + 0.0001);
    c.save(); c.translate(W / 2, y); c.scale(sc, sc); c.shadowColor = "rgba(20,30,80,.28)"; c.shadowBlur = 16; c.shadowOffsetY = 4; c.fillStyle = "rgba(255,255,255,.96)"; rr(c, -pw / 2, -ph / 2, pw, ph, ph / 2); c.fill(); c.shadowColor = "transparent"; c.fillStyle = "#2A2A3C"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(full, 0, 1); c.restore(); }

  /* ---------- 컷 1 · 이륙 ---------- */
  const D1 = 2.5, D2 = 2.8, DW = 0.45, D3 = 3.5, tA = D1, tB = D1 + D2, tC = tB + DW, tE = tC + D3;
  function takeoff(t){ const tod = TOD[0], n = NIGHT[tod], q = cl(t / D1), dist = W * 5.2 * Math.pow(q, 2.3), v = cl(Math.pow(q, 1.3) * 1.25), up = Math.max(0, t - 1.5), alt = H * 0.68 * up * up, cam = alt * 0.56;
    const gy = H * 0.68 + cam, sh = v * (1 - cl(up * 3)) * 1.6; c.save(); c.translate(Math.sin(t * 61) * sh, Math.sin(t * 47 + 1) * sh);
    sky(tod, tod, 0); drawStars(n, t, 0.6); if(n < 0.5) sun(W * 0.2, H * 0.2 + cam * 0.15, u * 3.4, 1 - n); else moon(W * 0.2, H * 0.2 + cam * 0.15, u * 3, n);
    c.globalAlpha = 0.9; [0, 1, 2].forEach(k => img(A.cl[k][0], W * ((0.15 + k * 0.42 - dist / W * 0.02) % 1.4 + 1.4) % 1.4 * 1 - u * 20, H * (0.14 + k * 0.09) + cam * 0.3)); c.globalAlpha = 1;
    layers(A.dep, gy, u * 6 + dist * 0.07, 0);
    const tn = TONE[tod], g = c.createLinearGradient(0, gy, 0, H); g.addColorStop(0, mix(tod === "day" ? "#86CC7C" : mix("#86CC7C", tn.near, 0.7), tn.mid, 0.1)); g.addColorStop(0.09, mix(tod === "day" ? "#6DB86A" : mix("#6DB86A", tn.near, 0.75), tn.mid, 0.1)); g.addColorStop(0.1, mix("#7B8494", tn.near, n * 0.8)); g.addColorStop(1, mix("#4A5262", tn.near, n * 0.9)); c.fillStyle = g; c.fillRect(-4, gy, W + 8, H - gy + 4);
    const gh = Math.max(u * 26, H - hb - (H * 0.68)), yr = gy + gh * 0.26, st = 1 + v * 9;
    c.fillStyle = "rgba(255,255,255,.9)"; for(let x = -((dist) % (u * 16)) - u * 16; x < W + u * 16; x += u * 16) c.fillRect(x, yr + gh * 0.16, u * 8 * (1 + v * 0.8), u * 0.7);   // 가운데 점선
    c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(-4, gy + gh * 0.16, W + 8, u * 0.3); c.fillRect(-4, gy + gh * 0.96, W + 8, u * 0.36);
    c.globalCompositeOperation = "lighter"; for(const [yy, gap, col, r, par] of [[gy + gh * 0.16, 9, "#7FC8FF", 0.42, 0.8], [gy + gh * 0.96, 13, "#FFD35A", 0.6, 1.15]]){ for(let x = -((dist * par) % (u * gap)) - u * gap; x < W + u * gap; x += u * gap){ c.fillStyle = rgba(col, 0.9); c.beginPath(); c.ellipse(x, yy, u * r * st, u * r, 0, 0, 7); c.fill(); glowAt(x, yy, u * r * 4, col, 0.35); } } c.globalCompositeOperation = "source-over";
    const len = Math.min(W * 0.72, H * 0.56), s = len / 204, px = W * L(0.36, 0.56, ease(q)), rot = -0.25 * ease(cl((t - 1.2) / 0.55)), py = yr + gh * 0.16 - 26 * s - (alt - cam);
    c.fillStyle = `rgba(10,15,40,${0.28 * (1 - cl(up * 1.6))})`; c.beginPath(); c.ellipse(px - up * W * 0.2, yr + gh * 0.17, len * 0.46 * (1 - cl(up) * 0.4), u * 1.3, 0, 0, 7); c.fill();
    c.strokeStyle = "rgba(255,255,255,.5)"; c.lineCap = "round"; for(let k = 0; k < 9; k++){ const yy = H * (0.18 + 0.45 * ((k * 0.37) % 1)) + cam * 0.2, x = W - ((dist * (1.4 + k * 0.13) + k * 97) % (W * 1.8)); c.globalAlpha = v * 0.5; c.lineWidth = 1 + (k % 3) * 0.5; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + u * (6 + v * 26), yy); c.stroke(); } c.globalAlpha = 1;
    if(up > 0 && up < 0.5){ c.fillStyle = `rgba(255,255,255,${0.5 * (1 - up * 2)})`; for(let k = 0; k < 5; k++){ c.beginPath(); c.arc(px - len * (0.1 + k * 0.07) - up * W * 0.5, yr + gh * 0.14 - k * u * 0.5, u * (1.4 + up * 6 + k * 0.5), 0, 7); c.fill(); } }
    plane(c, px, py, s, rot, {night:n, gear:1 - cl((up - 0.45) * 2.5), t});
    c.restore(); pill("꺅 뜬다 뜬다!! 🛫", cl((t - 1.05) / 1.3), H - hb - u * 7); }

  /* ---------- 컷 2 · 구름 위 ---------- */
  function cruise(t){ const k = ease(cl(t / D2)), a = TOD[1], b = TOD[2], n = L(NIGHT[a], NIGHT[b], k); sky(a, b, k);
    drawStars(cl((n - 0.35) * 1.7), t, 0.62); aurora(cl((n - 0.55) * 2.4) * (b === "night" ? 1 : 1 - k), t); shoot(t, cl((n - 0.6) * 3));
    const hz = H * 0.66, rising = b === "dawn", sx = W * 0.78, sy = rising ? L(hz + u * 5, hz - u * 12, k) : b === "night" ? L(hz - u * 10, hz + u * 8, k) : L(H * 0.22, hz - u * 9, k), sa = rising ? cl(k * 1.6) : b === "night" ? 1 - cl(k * 1.3) : 1;
    sun(sx, sy, u * 3.6, sa, b === "sunset" || rising || a === "sunset" ? "#FFC98A" : "#FFF1C4"); if(b === "night") moon(W * 0.2, H * 0.2, u * 3.2, cl(k * 1.5 - 0.3));
    if(a === "day"){ c.save(); c.globalAlpha = 0.34 * (1 - k * 0.6); c.lineWidth = u * 1.5; ["#FF7A8A", "#FFB05A", "#FFE46A", "#8EE08E", "#6FC2FF", "#B79CFF"].forEach((col, q) => { c.strokeStyle = col; c.beginPath(); c.arc(W * 0.24, hz + u * 16, u * (52 - q * 1.5), Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }); c.restore(); }   // 무지개
    const sp = t * W, dr = (s, x, y, al) => { c.globalAlpha = al; img(s, x, y); };
    for(let q = 0; q < 4; q++){ const x = W * 1.3 - ((sp * (0.1 + q * 0.03) + q * W * 0.43) % (W * 1.7)), y = hb + H * (0.07 + q * 0.085); dr(A.cl[q][1], x, y, 0.85 * (1 - k)); dr(A.cl[q][2], x, y, 0.85 * k); } c.globalAlpha = 1;
    const seaL = (L0, yy) => { const off = (sp * 0.42 * L0.k) % A.cw; for(let x = -off; x < W; x += A.cw){ c.globalAlpha = 1; img(L0.a, Math.floor(x), yy, A.cw + 2, L0.a.h); if(k > 0.01){ c.globalAlpha = k; img(L0.b, Math.floor(x), yy, A.cw + 2, L0.b.h); } } c.globalAlpha = 1; };
    seaL(A.sea[0], hz - A.sea[0].bp * 1.2); glowAt(sx, Math.min(sy, hz), u * 26, "#FFE2B0", 0.25 * sa);
    const len = Math.min(W * 0.74, H * 0.6), s = len / 204, px = W * L(0.4, 0.55, k) + Math.sin(t * 1.1) * u, py = H * 0.44 + Math.sin(t * 1.7) * u * 1.3 - k * u * 2, rot = -0.05 + Math.sin(t * 1.3 + 1) * 0.018;
    c.save(); c.translate(px, py); c.rotate(rot); for(const [ex, ey, w0] of [[-46 * s, 44 * s, 5], [-13 * s, 23 * s, 7], [-100 * s, -4 * s, 5]]){ const g = c.createLinearGradient(ex, 0, ex - W * 0.75, 0); g.addColorStop(0, `rgba(255,255,255,${0.62 - n * 0.2})`); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(ex, ey - w0 * s * 0.3); c.lineTo(ex - W * 0.75, ey - w0 * s * 1.6 + Math.sin(t * 3 + ex) * u * 0.6); c.lineTo(ex - W * 0.75, ey + w0 * s * 1.6 + Math.sin(t * 3 + ex) * u * 0.6); c.lineTo(ex, ey + w0 * s * 0.3); c.closePath(); c.fill(); } c.restore();   // 비행운
    plane(c, px, py, s, rot, {night:n, gear:0, t});
    seaL(A.sea[1], hz + A.sea[1].bp * 0.2); seaL(A.sea[2], H - hb - A.sea[2].bp * 2.4);
    for(const w of wisps){ const x = W * 1.4 - ((sp * w.v + w.p * W * 2.2) % (W * 2.4)), y = hb + w.y * (H - hb * 2) * 0.9 - u * 10, ws = A.cl[0][k < 0.5 ? 1 : 2]; c.globalAlpha = w.a; img(ws, x, y, ws.w * w.s * 2.2, ws.h * w.s * 1.1); } c.globalAlpha = 1;
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineCap = "round"; for(let q = 0; q < 10; q++){ const y = hb + (H - hb * 2) * ((q * 0.283 + 0.07) % 1), x = W * 1.2 - ((sp * (2.2 + q * 0.17) + q * 131) % (W * 1.9)); c.globalAlpha = 0.28; c.lineWidth = 1 + q % 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + u * (10 + q * 2), y); c.stroke(); } c.globalAlpha = 1;
    flare(sx, sy, sa * 0.9); pill(LINES[to] || LINES.tokyo, cl((t - 0.55) / 1.9), H - hb - u * 7); }

  /* ---------- 컷 3 · 도착 ---------- */
  function fireworks(t, a){ c.globalCompositeOperation = "lighter"; const loop = 4.2;
    for(const b of bursts){ const tt = ((t - b.t) % loop + loop) % loop, x = b.x * W, y = hb + b.y * (H - hb * 2); if(t < b.t) continue;
      if(tt < 0.3){ const q = tt / 0.3, yy = L(H * 0.72, y, eOut(q)); c.strokeStyle = rgba(b.col, 0.8 * a); c.lineWidth = 2; c.beginPath(); c.moveTo(x, yy + u * 5); c.lineTo(x, yy); c.stroke(); continue; }
      const q = (tt - 0.3) / 1.5; if(q > 1) continue; const R = rng(b.sd), rad = u * 20 * b.r * (1 - Math.exp(-4.2 * q)), al = (1 - q) ** 1.4 * a; glowAt(x, y, u * 18 * b.r * (1 - q), b.col, 0.22 * al * (1 - q));
      for(let k = 0; k < b.n; k++){ const an = k / b.n * 6.283 + R() * 0.2, rr0 = rad * (0.72 + R() * 0.36), px = x + Math.cos(an) * rr0, py = y + Math.sin(an) * rr0 + u * 9 * q * q, tw = 0.6 + 0.4 * Math.sin(t * 30 + k);
        c.strokeStyle = rgba(b.col, 0.55 * al); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + Math.cos(an) * rr0 * 0.8, y + Math.sin(an) * rr0 * 0.8 + u * 9 * q * q * 0.7); c.lineTo(px, py); c.stroke(); c.fillStyle = rgba(k % 3 ? b.col : "#FFFFFF", al * tw); c.beginPath(); c.arc(px, py, 1.4 + (1 - q) * 1.4, 0, 7); c.fill(); } }
    c.globalCompositeOperation = "source-over"; }
  function arrive(t){ const tod = TOD[3], n = NIGHT[tod], tn = TONE[tod], k = eOut(cl(t / 1.1)), base = H * 0.76, dy = (1 - k) * u * 30; sky(tod, tod, 0, base * 1.05);
    drawStars(tod === "night" ? 1 : tod === "dusk" ? 0.5 : 0, t, 0.5);
    if(tod === "night") moon(W * 0.8, hb + H * 0.12, u * 3.4, 1); else { const sx = to === "seoul" ? W * 0.62 : W * 0.24, sy = base - u * (to === "seoul" ? 9 : 6) + dy * 0.4;
      if(to === "seoul"){ c.save(); c.translate(sx, sy); c.rotate(t * 0.08); c.globalCompositeOperation = "lighter"; for(let q = 0; q < 14; q++){ c.rotate(Math.PI / 7); c.fillStyle = rgba("#FFE9A8", q % 2 ? 0.1 : 0.06); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.max(W, H) * 1.2, -u * 9); c.lineTo(Math.max(W, H) * 1.2, u * 9); c.closePath(); c.fill(); } c.restore(); c.globalCompositeOperation = "source-over"; }   // 해돋이 햇살
      sun(sx, sy, u * (to === "seoul" ? 5 : 4.4), 1, to === "seoul" ? "#FFD58A" : "#FFB48A"); }
    c.globalAlpha = 0.8; [0, 1, 2].forEach(q => img(A.cl[q][3], W * (0.05 + q * 0.4) - t * u * (2 + q) - u * 8, hb + H * (0.05 + q * 0.07))); c.globalAlpha = 1;
    const scroll = u * 4 + t * u * 3.2; layers(A.arr, base, scroll, dy);
    const g = c.createLinearGradient(0, base, 0, H); g.addColorStop(0, mix(tn.water, SKY[tod][2], 0.35)); g.addColorStop(1, mix(tn.water, tn.near, 0.45)); c.fillStyle = g; c.fillRect(0, base + dy * 0.5 - 1, W, H);   // 물 + 비친 그림
    c.save(); c.translate(0, (base + dy * 0.5) * 2); c.scale(1, -1); c.beginPath(); c.rect(0, base - H, W, H * 2); layers(A.arr, base, scroll, dy * 0.5, 0.22); c.restore();
    c.strokeStyle = rgba(tod === "night" ? "#FFE08A" : "#FFFFFF", 0.4); c.lineWidth = 1.2; c.lineCap = "round"; for(let q = 0; q < 26; q++){ const y = base + dy * 0.5 + u * 1.5 + ((q * 0.137) % 1) * (H - hb - base - u * 2), x = (q * 0.618 % 1) * W + Math.sin(t * 1.4 + q) * u * 2, w = u * (2 + (q % 5)); c.globalAlpha = 0.25 + 0.3 * Math.sin(t * 2.2 + q * 1.7) ** 2; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.stroke(); } c.globalAlpha = 1;
    if(to === "ny") fireworks(t, 1); else if(to === "seoul"){ const bx = W * (1.15 - t * 0.2), by = hb + H * 0.2; c.strokeStyle = rgba(tn.near, 0.85); c.lineWidth = 1.6; c.lineCap = "round"; for(const b of birds){ const x = bx + b.dx * W * 2.2, y = by + b.dy * H + Math.sin(t * 2 + b.p) * u, f = Math.sin(t * 9 + b.p) * u * 0.7; c.beginPath(); c.moveTo(x - u * 1.3, y - f); c.quadraticCurveTo(x - u * 0.5, y - u * 0.5, x, y); c.quadraticCurveTo(x + u * 0.5, y - u * 0.5, x + u * 1.3, y - f); c.stroke(); } }
    const pq = cl((t - 0.15) / 2.3), len = Math.min(W * 0.46, H * 0.36), s = len / 204, px = L(-len * 0.7, W + len * 0.7, pq), py = L(H * 0.4, H * 0.6, eOut(pq));   // 내려오는 비행기
    if(pq > 0 && pq < 1){ c.save(); c.translate(px, py); c.rotate(0.05); c.globalCompositeOperation = "lighter"; const lg = c.createLinearGradient(60 * s, 0, 60 * s + len * 0.8, len * 0.18); lg.addColorStop(0, `rgba(255,244,200,${0.3 + n * 0.35})`); lg.addColorStop(1, "rgba(255,244,200,0)"); c.fillStyle = lg; c.beginPath(); c.moveTo(60 * s, 12 * s); c.lineTo(60 * s + len * 0.8, -len * 0.02); c.lineTo(60 * s + len * 0.8, len * 0.3); c.closePath(); c.fill(); c.restore(); c.globalCompositeOperation = "source-over"; plane(c, px, py, s, 0.05, {night:n, gear:1, t}); }
    if(to === "tokyo"){ for(const p of petals){ const x = ((p.x + t * 0.05 * p.d + Math.sin(t * p.v + p.p) * 0.03) % 1 + 1) % 1 * W, y = hb + ((p.y + t * 0.09 * p.v) % 1) * (H - hb * 2); c.save(); c.translate(x, y); c.rotate(t * p.v * 2 + p.p); c.fillStyle = `rgba(255,${180 + (p.p * 9 | 0) % 40},${205 + (p.p * 5 | 0) % 30},.9)`; c.beginPath(); c.ellipse(0, 0, u * 1.05 * p.s, u * 0.55 * p.s * Math.abs(Math.cos(t * p.v * 1.7 + p.p)) + 0.6, 0, 0, 7); c.fill(); c.restore(); } }
    const ts = t - 0.95, st = A.stamp, cy = hb + (H - hb * 2) * 0.3;   // 입국 도장 쾅
    if(ts > 0){ const q = cl(ts / 0.2), sc = L(2.6, 1, q * q), R = st.w / 2.2, hit = cl((ts - 0.2) / 0.4), sh = ts > 0.2 ? (1 - hit) * 5 * Math.sin(ts * 70) : 0;
      c.save(); c.translate(W / 2 + sh, cy); c.rotate(-0.14);
      if(ts > 0.2 && hit < 1){ c.strokeStyle = `rgba(255,255,255,${0.7 * (1 - hit)})`; c.lineWidth = 3 * (1 - hit) + 0.5; c.beginPath(); c.arc(0, 0, R * (1.05 + hit * 0.7), 0, 7); c.stroke(); }
      c.globalAlpha = cl(ts / 0.12); c.scale(sc, sc); c.shadowColor = "rgba(15,20,60,.4)"; c.shadowBlur = 22; c.shadowOffsetY = 6; c.fillStyle = "rgba(255,250,238,.96)"; c.beginPath(); c.arc(0, 0, R * 1.08, 0, 7); c.fill(); c.shadowColor = "transparent"; img(st, -st.w / 2, -st.h / 2); c.restore();
      const tq = cl((ts - 0.32) / 0.35); if(tq > 0){ const fs = cl(W * 0.078, 24, 46), ty = cy + R * 1.08 + fs * 1.15; c.save(); c.translate(W / 2, ty); c.scale(eBack(tq), eBack(tq)); c.font = `900 ${fs}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.strokeStyle = "rgba(18,22,66,.62)"; c.lineWidth = fs * 0.24; c.strokeText(o.title || `${CITY[to].ko} 도착!`, 0, 0); c.fillStyle = "#FFFFFF"; c.fillText(o.title || `${CITY[to].ko} 도착!`, 0, 0); c.restore(); } } }

  /* ---------- 구름 속 · 영화 띠 ---------- */
  function wipe(cover, t){ if(cover <= 0.001) return; c.fillStyle = rgba(mix("#FFFFFF", CLOUD[TOD[2]][0], 0.55), cl(cover * 1.15)); c.fillRect(0, 0, W, H);
    for(let q = 0; q < 12; q++){ const s = A.wipe[q % 3], sc = 2.2 + (q % 4) * 0.5, x = W * 1.5 - ((t * W * (1.5 + (q % 5) * 0.22) + q * W * 0.37) % (W * 2.8)), y = hb * 0.4 + ((q * 0.381) % 1) * H * 0.95 - s.h * sc * 0.5; c.globalAlpha = cl(cover * 1.5) * 0.8; img(s, x, y, s.w * sc, s.h * sc); } c.globalAlpha = 1; }
  function bars(t, prog){ const k = eOut(cl(t / 0.45)), h = hb * k; c.fillStyle = "#070914"; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h + 1); if(k < 0.6) return; const al = cl((k - 0.6) * 2.5);
    c.globalAlpha = al * 0.72; c.fillStyle = "#FFF"; c.font = `700 ${cl(hb * 0.26, 10, 13)}px ${FONT}`; c.textBaseline = "middle"; c.textAlign = "left"; const cap = "CREYONG AIR  ·  CR 001"; let cx = Math.max(14, u * 3); for(const ch of cap){ c.fillText(ch, cx, hb * 0.56); cx += c.measureText(ch).width + 1.6; }
    c.globalAlpha = al; const fs = cl(hb * 0.32, 12, 15), y = H - hb * 0.5, pad = Math.max(14, u * 3); c.font = `800 ${fs}px ${FONT}`; const a = `${CITY[from].flag} ${CITY[from].ko}`, b = `${CITY[to].flag} ${CITY[to].ko}`, wa = c.measureText(a).width, wb = c.measureText(b).width, x0 = pad + wa + 12, x1 = W - pad - wb - 12;
    c.fillText(a, pad, y); c.textAlign = "right"; c.fillText(b, W - pad, y); c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = 2; c.setLineDash([2, 7]); c.lineCap = "round"; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
    c.setLineDash([]); c.strokeStyle = "#FF8FB8"; c.beginPath(); c.moveTo(x0, y); c.lineTo(L(x0, x1, prog), y); c.stroke(); { const ps = hb * 0.0042 + 0.07; plane(c, L(x0 + ps * 100, x1 - ps * 104, prog), y - 1, ps, -0.06, {gear:0, t:0.5}); } c.globalAlpha = 1; }

  /* ---------- 진행 ---------- */
  let T = 0, last = 0, real = 0, mid = false, go = false, holdAt = 0, isReady = false, done = false, dead = false, raf = 0; const fired = {};
  const S = o.snd, snd = (key, fn) => { if(fired[key] || !S) return; fired[key] = 1; try { fn(S.t()); } catch(_){} };
  function frame(ts){ if(dead) return; if(!el.isConnected){ api.close(true); return; } raf = requestAnimationFrame(frame); const dt = Math.min(0.05, Math.max(0, (ts - last) / 1000 || 0)); last = ts; real += dt; if(o.seek == null) T += dt; else T = o.seek;
    if(T >= tC && !mid){ mid = true; holdAt = real; try { o.onMid?.(); } catch(_){} }
    if(mid && !go){ if((isReady && real - holdAt > 0.35) || real - holdAt > 7 || o.seek != null) go = true; else T = tC; }
    if(T >= tE && !done){ done = true; try { o.onDone?.(); } catch(_){} }
    draw(); }
  function draw(){ c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    if(T < tA){ takeoff(T); snd("roar", t => { S.hiss(t, 1.1, {vol:0.1, f:260, to:700, q:0.6}); S.hiss(t + 0.7, 1.3, {vol:0.2, f:500, to:1600, q:0.6}); S.hiss(t + 1.5, 1.4, {vol:0.3, f:900, to:3200, q:0.5}); S.tone(62, t, 2.4, {type:"sawtooth", vol:0.05, slide:2.6}); }); }
    else if(T < tC){ cruise(T - tA); snd("sky", t => { S.hiss(t, 3, {vol:0.07, f:900, q:0.3}); [76, 79, 84, 88, 91].forEach((m, k) => S.tone(440 * Math.pow(2, (m - 69) / 12), t + 0.25 + k * 0.13, 0.7, {type:"triangle", vol:0.09})); }); if(T >= tB) snd("whoosh", t => S.hiss(t, 0.8, {vol:0.26, f:3200, to:500, q:0.5})); }
    else { const ta = T - tC; arrive(go ? ta : 0); if(go){ snd("chime", t => { S.tone(659.3, t, 0.8, {vol:0.16}); S.tone(523.3, t + 0.32, 1.1, {vol:0.16}); });
        if(ta > 1.15) snd("stamp", t => { S.tone(120, t, 0.22, {vol:0.4, slide:0.4}); S.hiss(t, 0.12, {vol:0.3, f:500}); [72, 76, 79, 84, 88].forEach((m, k) => S.tone(440 * Math.pow(2, (m - 69) / 12), t + 0.2 + k * 0.1, k === 4 ? 0.8 : 0.2, {type:"triangle", vol:0.17})); });
        if(to === "ny") for(const b of bursts) if(ta > b.t + 0.3 && b.t < 3) snd("fw" + b.sd, t => { S.hiss(t, 0.5, {vol:0.1, f:2600, to:900, q:0.4}); S.tone(90, t, 0.18, {vol:0.14, slide:0.5}); }); } }
    const fl = Math.max(0, 1 - Math.abs(T - tA) / 0.2); if(fl > 0){ c.fillStyle = `rgba(255,255,255,${fl * 0.92})`; c.fillRect(0, 0, W, H); }
    const cover = T < tB ? 0 : T < tC ? ease((T - tB) / DW) : !go ? 1 : 1 - ease(cl((T - tC) / 0.7)); wipe(cover, real);
    if(mid && !go && real - holdAt > 1.4){ c.fillStyle = "rgba(60,80,130,.8)"; c.font = `800 ${cl(W * 0.045, 15, 20)}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("구름을 지나는 중… ☁️", W / 2, H / 2); }
    bars(real, cl(T < tC ? T / tC * 0.82 : 0.82 + (go ? cl((T - tC) / 1.6) : 0) * 0.18)); }
  const api = {el, get t(){ return T; }, ready(){ isReady = true; },
    skip(){ if(T < tB){ T = tB; fired.roar = fired.sky = 1; } else if(go && T < tE - 0.05){ T = Math.max(T, tC + 1.6); if(T < tE - 0.5) T = tE - 0.5; } },
    close(now){ if(dead && !now) return; removeEventListener("resize", onRs); if(now){ dead = true; cancelAnimationFrame(raf); el.remove(); return; } el.classList.remove("on"); setTimeout(() => { dead = true; cancelAnimationFrame(raf); el.remove(); }, 380); },
    seek(t){ o.seek = t; T = t; mid = true; go = true; draw(); }};
  el.querySelector("button").addEventListener("click", ev => { ev.stopPropagation(); api.skip(); });
  requestAnimationFrame(() => el.classList.add("on")); raf = requestAnimationFrame(ts => { last = ts; frame(ts); });
  return api;
}
