'use strict';
// 3D 人體：自己寫的小型 WebGL 顯示器，模型資料在 body-model.js
function createBody3D({onPick, onFace}) {
  const M = window.BODY_MODEL;
  const canvas = document.createElement('canvas');
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  if (!M) return null;
  const pos = Float32Array.from(new Int16Array(bytes(M.pos).buffer), v => v / 10000);
  const idx = new Uint16Array(bytes(M.idx).buffer), ids = bytes(M.id), edge = bytes(M.edge);
  const count = ids.length;
  const nor = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    const u = [0,1,2].map(k => pos[b + k] - pos[a + k]), v = [0,1,2].map(k => pos[c + k] - pos[a + k]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const p of [a, b, c]) for (let k = 0; k < 3; k++) nor[p + k] += n[k];
  }
  for (let i = 0; i < nor.length; i += 3) { const l = Math.hypot(nor[i], nor[i+1], nor[i+2]) || 1; nor[i] /= l; nor[i+1] /= l; nor[i+2] /= l; }

  const CY = .91, HALF = .93, DIST = 4;
  const VS = `attribute vec3 p,n; attribute float m,e;
    uniform vec4 u[${M.muscles.length}]; uniform float yaw, aspect;
    varying vec3 col, nn; varying float ed;
    void main(){
      vec4 s = u[int(m + .5)]; vec3 q = p + n * s.w;
      float c = cos(yaw), si = sin(yaw);
      vec3 r = vec3(c*q.x + si*q.z, q.y - ${CY}, -si*q.x + c*q.z);
      nn = vec3(c*n.x + si*n.z, n.y, -si*n.x + c*n.z); col = s.rgb; ed = e;
      float k = ${DIST}.0 / (${DIST}.0 - r.z);
      gl_Position = vec4(r.x * k / (${HALF} * aspect), r.y * k / ${HALF}, -r.z, 1.0);
    }`;
  const FS = `precision mediump float; varying vec3 col, nn; varying float ed; uniform vec3 groove;
    void main(){
      vec3 N = normalize(nn);
      float d = max(dot(N, normalize(vec3(-.35, .45, .82))), 0.0);
      float rim = pow(1.0 - clamp(N.z, 0.0, 1.0), 3.0);
      vec3 base = mix(groove, col, .5 + .5 * smoothstep(0.0, .45, ed));
      gl_FragColor = vec4(base * (.58 + .52 * d) + col * rim * .22, 1.0);
    }`;
  let gl, U, yaw = 0, anim = 0, colors = new Float32Array(M.muscles.length * 4), groove = [0, 0, 0], queued = false, facing = 'front';

  function setup() {
    gl = canvas.getContext('webgl', {alpha: true, antialias: true});
    if (!gl) return false;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return false; }
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return false; }
    gl.useProgram(prog);
    const attr = (name, data, size, type, norm) => {
      const loc = gl.getAttribLocation(prog, name), buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, 0, 0);
    };
    attr('p', pos, 3, gl.FLOAT, false); attr('n', nor, 3, gl.FLOAT, false);
    attr('m', ids, 1, gl.UNSIGNED_BYTE, false); attr('e', edge, 1, gl.UNSIGNED_BYTE, true);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    U = Object.fromEntries(['u[0]', 'yaw', 'aspect', 'groove'].map(n => [n, gl.getUniformLocation(prog, n)]));
    gl.enable(gl.DEPTH_TEST);
    return true;
  }
  function paint() {
    queued = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4fv(U['u[0]'], colors); gl.uniform1f(U.yaw, yaw); gl.uniform1f(U.aspect, w / h); gl.uniform3fv(U.groove, groove);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  }
  const draw = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  function rotate(v) {
    yaw = v; canvas.dataset.yaw = v.toFixed(3);
    const f = Math.cos(v) >= 0 ? 'front' : 'back';
    if (f !== facing) { facing = f; onFace(f); }
    draw();
  }
  // 轉到正面或背面（走最短路徑）
  function turnTo(side, animate = true) {
    cancelAnimationFrame(anim);
    const base = side === 'back' ? Math.PI : 0;
    let delta = ((base - yaw) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
    if (Math.abs(Math.abs(delta) - Math.PI) < 1e-3) delta = Math.PI;
    const from = yaw;
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(delta) < 1e-3) return rotate(from + delta);
    const dur = 350 + 450 * Math.abs(delta) / Math.PI; let start = null;
    const step = t => {
      start ??= t;
      const k = Math.min(1, (t - start) / dur), ease = k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      rotate(from + delta * ease);
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  // 點選：找出游標附近最靠前的頂點
  function pick(x, y) {
    const W = canvas.clientWidth, H = canvas.clientHeight, c = Math.cos(yaw), s = Math.sin(yaw);
    let best = null, depth = -9;
    for (let i = 0; i < count; i++) {
      const px = pos[i*3], py = pos[i*3+1] - CY, pz = pos[i*3+2], rz = -s * px + c * pz, k = DIST / (DIST - rz);
      const sx = (((c * px + s * pz) * k / (HALF * W / H)) + 1) * W / 2, sy = (1 - py * k / HALF) * H / 2;
      if (Math.abs(sx - x) < 9 && Math.abs(sy - y) < 9 && rz > depth) { depth = rz; best = ids[i]; }
    }
    return best === null ? null : M.muscles[best];
  }
  let drag = null;
  canvas.addEventListener('pointerdown', e => { cancelAnimationFrame(anim); drag = {x: e.clientX, y: e.clientY, yaw, moved: false}; try { canvas.setPointerCapture(e.pointerId); } catch {} });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6) drag.moved = true;
    if (drag.moved) rotate(drag.yaw + dx * .014);
  });
  canvas.addEventListener('pointerup', e => {
    if (drag && !drag.moved && Math.abs(e.clientY - drag.y) < 8) {
      const b = canvas.getBoundingClientRect(), m = pick(e.clientX - b.left, e.clientY - b.top);
      if (m?.part) onPick(m.part);
    }
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => drag = null);
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { setup(); draw(); });
  if (!setup()) return null;
  new ResizeObserver(draw).observe(canvas);
  canvas.setAttribute('role', 'img');
  return {
    canvas, turnTo, pick,
    // style(muscle) 回傳 {rgb:[0~1], grow:公尺}
    paint(style, grooveRGB) {
      M.muscles.forEach((m, i) => { const s = style(m); colors.set([...s.rgb, s.grow || 0], i * 4); });
      groove = grooveRGB; draw();
    }
  };
}
