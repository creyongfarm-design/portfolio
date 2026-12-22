/* 동네 구역 공통 도구 (2026-12-01): floor3d_mart.js · floor3d_japan.js · floor3d_usa.js 가 같이 씀 (floor3d_joseon.js 에서 쓰던 것을 모음)
   kit(K, W, LG) → 좌표 · 상자 · 막대 · 공 · 원판 · 빛 번짐 · 막기 상자 · 움직이는 메시 · 벽 그림 · 던지는 물건(Shots)
   높이는 2.5D px (31.1px = 1칸). 처마·차양처럼 머리 위에 뜨는 것은 밑면이 40px(1.3칸) 위여야 안 막음 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const PI = Math.PI;
export const rnd = k => { const v = Math.sin(k * 12.9898 + 4.37) * 43758.5453; return v - Math.floor(v); };
export const D = (l, d) => [l, d];
export const H = px => px / 31.1;
export { THREE };

export function kit(K, W, LG){
  const X = i => K.X(i), Z = j => K.Z(j), hz = p => K.hz(p);
  const B = (i, j, w, d, h, col, z0 = 0, o = {}) => K.B(i, j, w, d, h, col, z0, o);
  const C = c => Array.isArray(c) ? c : [c, K.sh(c, -0.42)[0] || c];   // 한 색 → 낮·밤 두 벌
  const myGeo = g => { LG.push(g); return g; };
  function rod(a, b, r, col, cls = "s", seg = 8){
    const A = new THREE.Vector3(X(a[0]), hz(a[2]), Z(a[1])), C2 = new THREE.Vector3(X(b[0]), hz(b[2]), Z(b[1])), len = A.distanceTo(C2); if(len < 1e-4) return;
    const o = K.sm(K.cyl(r, r, len, seg), col, (A.x + C2.x) / 2, (A.y + C2.y) / 2, (A.z + C2.z) / 2, null, cls); o.lookAt(C2); o.rotateX(PI / 2); return o; }
  const ball = (i, j, zp, r, col, cls = "m", seg = 12) => K.sm(K.sph(r, seg, Math.max(6, seg * 0.75 | 0)), col, X(i), hz(zp), Z(j), null, cls);
  const disc = (i, j, r, zp, hp, col, cls = "m", seg = 20) => { const Hh = Math.max(0.006, hz(hp)); return K.sm(K.cyl(r, r, Hh, seg), col, X(i), hz(zp) + Hh / 2, Z(j), null, cls); };
  const post = (i, j, r, hp, col, z0 = 0, cls = "m", seg = 10) => K.sm(K.cyl(r, r, hz(hp), seg), col, X(i), hz(z0) + hz(hp) / 2, Z(j), null, cls);
  const gl = (i, j, zp, rpx, col, a) => { const g = {p:new THREE.Vector3(X(i), hz(zp), Z(j)), s:rpx / 31.3 * 2, c:new THREE.Color(col), a}; W.glows.push(g); return g; };
  const block = (i0, j0, i1, j1, top) => W.extraBoxes.push([X(i0), Z(j0), X(i1), Z(j1), 0.02, top]);
  const text = (t, i, j, z, axis, size, col, w = 800) => K.wtext(t, i, j, z, axis, size, col, null, w, K.FONT);
  /* 네 점으로 된 판 (차양·기운 지붕). 점 = [i, j, z px] */
  function quad(a, b, c, d, col, cls = "m"){ const P = p => [X(p[0]), hz(p[2]), Z(p[1])], g = myGeo(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute([...P(a), ...P(b), ...P(c), ...P(d), ...P(a), ...P(b), ...P(c), ...P(d)], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]); g.computeVertexNormals(); return K.sm(g, col, 0, 0, 0, null, cls); }
  /* 벽 그림: axis "i"·"-i" = (a0~a1 = i 범위, fixed = j) · "j"·"-j" = (a0~a1 = j 범위, fixed = i) */
  function wallArt(a0, a1, fixed, z0, z1, draw, axis = "i", px = 34){
    const len = Math.abs(a1 - a0), hgt = hz(z1 - z0), wpx = Math.max(8, Math.round(len * px)), hpx = Math.max(8, Math.round((z1 - z0) / 31.1 * px));
    if(axis === "i" || axis === "-i") K.decal(wpx, hpx, draw, len, hgt, axis, (a0 + a1) / 2, fixed, hz((z0 + z1) / 2)); else K.decal(wpx, hpx, draw, len, hgt, axis, fixed, (a0 + a1) / 2, hz((z0 + z1) / 2)); }
  /* 정점 색 한 덩어리 (움직이는 물건, 낮·밤 두 벌) */
  function Merge(){
    const parts = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    return {
      add(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = null){ e.set(rx, ry, rz); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, y, z), q, s ? new THREE.Vector3(...s) : new THREE.Vector3(1, 1, 1)); parts.push({g, c:K.cp(C(col)), m:m4.clone()}); },
      geo(){
        const gs = parts.map(p => { const g = p.g.index ? p.g.toNonIndexed() : p.g.clone(); Object.keys(g.attributes).forEach(k => { if(k !== "position" && k !== "normal") g.deleteAttribute(k); });
          g.applyMatrix4(p.m); const n = g.attributes.position.count, a = new Float32Array(n * 3), b = new Float32Array(n * 3), cl = new THREE.Color(p.c[0]), cd = new THREE.Color(p.c[1]);
          for(let k = 0; k < n; k++){ a.set([cl.r, cl.g, cl.b], k * 3); b.set([cd.r, cd.g, cd.b], k * 3); }
          g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.userData = {d:b}; return g; });
        const out = mergeGeometries(gs, false), L = out.attributes.color.array.slice(), Dk = new Float32Array(L.length); let off = 0;
        gs.forEach(g => { Dk.set(g.userData.d, off); off += g.userData.d.length; g.dispose(); }); out.userData = {L, D:Dk}; return out; }};
  }
  function dynMesh(g){ const m = new THREE.Mesh(g, K.cutaway(new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.6}))); m.castShadow = true; K.R.scene.add(m); W.recolor.push(m); return m; }
  /* 빛 번짐 (build 맨 끝에 glowInit, tick 에서 glowTick) */
  const m4 = new THREE.Matrix4(), sc3 = new THREE.Vector3(), col = new THREE.Color(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  function glowInit(){ const gc = document.createElement("canvas"); gc.width = gc.height = 64; const x = gc.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const gm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(gc), transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, toneMapped:false}), Math.max(1, W.glows.length));
    gm.frustumCulled = false; gm.renderOrder = 3; K.R.scene.add(gm); W.gm = gm; }
  function glowTick(tm){ if(!W.gm) return; const dk = !!K.R.dark, cam = K.R.camera;
    W.glows.forEach((g, k) => { let a = g.a(tm, dk); const dc = cam.position.distanceTo(g.p); a *= Math.min(1, Math.max(0, (dc - 2.0) / 3.0));
      if(!(a > 0.004)){ W.gm.setMatrixAt(k, ZERO); return; }
      col.copy(g.c); m4.compose(g.p, cam.quaternion, sc3.set(g.s, g.s, 1)); W.gm.setMatrixAt(k, m4); W.gm.setColorAt(k, col.multiplyScalar(Math.min(1, a))); });
    W.gm.instanceMatrix.needsUpdate = true; if(W.gm.instanceColor) W.gm.instanceColor.needsUpdate = true; }
  const boxTick = KIT => { if(W.extraBoxes.length && KIT.R && KIT.R.boxes && !W.boxDone){ W.boxDone = true; KIT.R.boxes = Float32Array.from([...KIT.R.boxes, ...W.extraBoxes.flat()]); KIT.R.pg = null; } };
  const recolor = dark => W.recolor.forEach(m => { const u = m.geometry.userData, a = m.geometry.attributes.color; if(u && u.L && a){ a.array.set(dark ? u.D : u.L); a.needsUpdate = true; } });
  /* 던지는 물건 n개 (화살 · 공): throw(k, from, to, ok, arc) 로 포물선, 끝나면 rest(m, ok) */
  function Shots(n, mkGeo, o = {}){ const UP = new THREE.Vector3(0, 1, 0), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion();
    const L = []; for(let k = 0; k < n; k++){ const m = dynMesh(mkGeo(k)); m.visible = false; L.push({m, on:false, a:new THREE.Vector3(), b:new THREE.Vector3()}); }
    return {list:L,
      throw(k, from, to, ok, arc = 1.05, ms = 760){ const A = L[k % n]; A.on = true; A.done = false; A.ok = !!ok; A.t0 = K.clock(); A.arc = arc; A.ms = ms; A.m.visible = true; A.m.rotation.set(0, 0, 0); A.a.set(X(from[0]), hz(from[2]), Z(from[1])); A.b.set(X(to[0]), hz(to[2]), Z(to[1])); },
      reset(){ L.forEach(A => { A.on = false; A.m.visible = false; }); },
      tick(tm){ L.forEach(A => { if(!A.on) return; const u = Math.min(1, (tm - A.t0) / A.ms), m = A.m;
        if(u < 1){ m.position.lerpVectors(A.a, A.b, u); m.position.y += Math.sin(u * PI) * A.arc; if(o.aim){ v3.subVectors(A.b, A.a); v3.y += Math.cos(u * PI) * A.arc * PI; q4.setFromUnitVectors(UP, v3.normalize()); m.quaternion.copy(q4); } else m.rotation.x += 0.2; }
        else if(!A.done){ A.done = true; m.position.copy(A.b); if(o.rest) o.rest(m, A.ok, A); } else if(o.after) o.after(m, A, (tm - A.t0 - A.ms) / 1000); }); }};
  }
  /* 자주 쓰는 소품 */
  function tree(i, j, s = 1, cols = [D("#8CC478", "#34502E"), D("#A9D48E", "#3E5A38"), D("#7FB86E", "#2E4A2E")], trunk = D("#7A5A3C", "#4A3828")){
    K.sm(K.cyl(0.07 * s, 0.1 * s, hz(44 * s), 8), trunk, X(i), hz(22 * s), Z(j), null, "m");
    [[0, 0, 66, 0.6], [-0.36, 0.1, 58, 0.44], [0.36, -0.06, 59, 0.46], [0.05, 0.34, 56, 0.42], [0, -0.3, 61, 0.4], [0.02, 0.02, 80, 0.4]].forEach(([di, dj, z, r], k) => ball(i + di * s, j + dj * s, z * s, r * s, cols[k % cols.length], "m", 12)); }
  function lamp(i, j, hgt = 66, colr = "#FFD9A0", pole = D("#5B6662", "#8A8F8A")){
    post(i, j, 0.04, hgt, pole, 0, "s", 8); disc(i, j, 0.1, 0, 2.2, pole, "s", 12);
    K.sm(K.cyl(0.11, 0.08, hz(12), 12), D("#FFF6DC", "#FFE3A8"), X(i), hz(hgt + 6), Z(j), null, "glow"); K.sm(K.cyl(0.025, 0.15, hz(4.5), 12), pole, X(i), hz(hgt + 14.5), Z(j), null, "s");
    gl(i, j, hgt + 6, 34, colr, (tm, dk) => dk ? 0.75 : 0); }
  function planter(i, j, colr = "#F4A7B9", potc = D("#E6DFD2", "#4A4640")){ disc(i, j, 0.24, 0, 10, potc, "m", 14);
    for(let k = 0; k < 6; k++){ const a = k / 6 * PI * 2; ball(i + Math.cos(a) * 0.12, j + Math.sin(a) * 0.12, 14 + (k % 2) * 3, 0.07, C(colr), "m", 8); } ball(i, j, 17, 0.08, D("#FFF4C2", "#7A7450"), "m", 8); }
  function table(i, j, r = 0.45, top = D("#F4F1EA", "#6A665E"), z = 20){ post(i, j, 0.05, z, D("#8A8F8A", "#55595A"), 0, "s", 8); disc(i, j, r, z, 1.6, top, "m", 18); disc(i, j, 0.2, 0, 1.2, D("#8A8F8A", "#55595A"), "s", 12); }
  function stool(i, j, colr, z = 11.4){ post(i, j, 0.035, z, D("#8A8F8A", "#55595A"), 0, "s", 8); disc(i, j, 0.2, z, 2, C(colr), "m", 14); }
  return {X, Z, hz, B, C, myGeo, rod, ball, disc, post, gl, block, text, quad, wallArt, Merge, dynMesh, glowInit, glowTick, boxTick, recolor, Shots, tree, lamp, planter, table, stool};
}
/* 바닥 그림 도구 */
export function paintKit(c, dark, K){
  const v = (l, d) => dark ? d : l, FS = K ? K.FS : 56;
  const rect = (i0, j0, i1, j1, col) => { c.fillStyle = col; c.fillRect(i0, j0, i1 - i0, j1 - j0); };
  const rr = (i0, j0, i1, j1, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(i0, j0, i1 - i0, j1 - j0, r); c.fill(); };
  const ell = (i, j, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(i, j, rx, ry, 0, 0, 7); c.fill(); };
  const line = (i0, j0, i1, j1, col, w = 0.02) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(i0, j0); c.lineTo(i1, j1); c.stroke(); };
  const text = (t, i, j, size, col, w = 800, rot = 0) => { c.save(); c.translate(i, j); c.rotate(rot); c.scale(1 / FS, 1 / FS); c.font = `${w} ${size / 31.3 * FS}px ${K ? K.FONT : "sans-serif"}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(t, 0, 0); c.restore(); };
  const glow = (i, j, r, c0) => { const g = c.createRadialGradient(i, j, 0, i, j, r); g.addColorStop(0, c0); g.addColorStop(1, "rgba(255,230,190,0)"); c.fillStyle = g; c.beginPath(); c.arc(i, j, r, 0, 7); c.fill(); };
  return {v, rect, rr, ell, line, text, glow};
}
