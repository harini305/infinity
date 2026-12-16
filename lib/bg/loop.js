import { program, buffer, loseContext } from './gl';
import { pick } from '@/components/Pic';
import { signal } from '@/lib/motion';
// Infinity loop: the hotel's photos ride a figure-of-eight ribbon in real perspective above still water.
// It moves on one photo at a time, and visitors can drag it round, throw it, or click a photo to bring it forward.
export const PHOTOS = ['h1', 'h3', 'h4', 'h2', 'i3', 'i1'];
const N = PHOTOS.length, STEP = (Math.PI * 2) / N, SEG = 28, B = 0.085, C = 0.62, HGT = 0.86, D = 3.3, TILT = 0.13;
const VS = `attribute vec2 a;uniform vec2 uR,uL;uniform float uU,uTh,uT,uM;varying vec2 vQ;varying float vF,vD;
void main(){
 float th=uTh+a.x*${(STEP * 0.955).toFixed(5)};
 vec3 p=vec3(sin(th),${B}*sin(2.*th)+.012*sin(th*3.+uT*.9),${C}*cos(th));
 p.y+=a.y*${HGT};
 float fl=-${(HGT / 2 + B * 0.9).toFixed(4)};vD=fl-p.y;
 if(uM>.5){p.y=2.*fl-p.y-.03;p.x+=.010*sin(p.y*34.+uT*1.8);}
 float y=uL.x*.13,t=${TILT}+uL.y*.04;
 p=vec3(p.x*cos(y)+p.z*sin(y),p.y,p.z*cos(y)-p.x*sin(y));
 p=vec3(p.x,p.y*cos(t)-p.z*sin(t),p.z*cos(t)+p.y*sin(t));
 float w=(${D}-p.z)/${D};
 vec2 s=vec2(p.x,p.y+.13)*uU*2./uR;
 gl_Position=vec4(s,0.,w);vQ=a;vF=cos(th);}`;
const FS = `precision highp float;uniform sampler2D uS;uniform float uA,uM,uO;varying vec2 vQ;varying float vF,vD;
void main(){
 vec2 sz=vec2(${(STEP * 0.955).toFixed(4)},${HGT});vec2 q=abs(vQ)*sz-(sz*.5-.05);
 float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.05;float al=smoothstep(.004,-.004,d);
 float pa=sz.x/sz.y;vec2 uv=vec2(vQ.x,-vQ.y)/1.04;if(uA>pa)uv.x*=pa/uA;else uv.y*=uA/pa;
 vec3 c=texture2D(uS,uv+.5).rgb;
 float f=smoothstep(-.35,.80,vF);
 c=mix(mix(c,vec3(.125,.175,.385),.60),c,f);
 c+=vec3(.95,.85,.65)*.10*exp(-pow((vF-.62)*5.,2.));
 if(uM>.5){al*=.30*(1.-smoothstep(-.02,.46,-vD))*(.45+.55*f);}
 al*=uO;gl_FragColor=vec4(c*al,al);}`;
export function create(canvas, { mobile }) {
  const opts = { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' };
  const gl2 = canvas.getContext('webgl2', opts), gl = gl2 || canvas.getContext('webgl', opts); if (!gl) throw new Error('no webgl');
  const { p, u } = program(gl, VS, FS); gl.useProgram(p);
  const v = []; for (let k = 0; k <= SEG; k++) v.push(k / SEG - 0.5, -0.5, k / SEG - 0.5, 0.5);
  const b = buffer(gl, new Float32Array(v)), at = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const host = canvas.parentElement, tex = []; let W = 1, H = 1, U = 1, cssU = 1, dead = false, born = 0, T = 0, prev = 0;
  let ph = 2.6, vel = 0, goal = 0, next = 0, g = null, front = 0;
  (async () => { for (const n of PHOTOS) {
    const im = new Image(); im.src = pick(`/img/${n}.webp`); await im.decode(); if (dead) return;
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (gl2) gl.generateMipmap(gl.TEXTURE_2D);
    tex.push({ t, a: im.naturalWidth / im.naturalHeight }); await new Promise((r) => setTimeout(r, 40));
  } })().catch(() => {});
  const wait = () => { next = T + 4.6; };
  // Photo k sits at angle (k - ph) * STEP, so ph = k puts it in front.
  const down = (e) => { if (e.button) return; g = { x: e.clientX, y: e.clientY, ph, px: e.clientX, pt: performance.now(), v: 0, moved: false }; host.setPointerCapture(e.pointerId); };
  const move = (e) => { if (!g) return; const dx = e.clientX - g.x; if (!g.moved && Math.abs(dx) < 5) return; g.moved = true; host.classList.add('dragging');
    const n = performance.now(), dt = Math.max(8, n - g.pt) / 1000; g.v = g.v * 0.5 - ((e.clientX - g.px) / (cssU * 1.2) / dt) * 0.5; g.px = e.clientX; g.pt = n; ph = goal = g.ph - dx / (cssU * 1.2); vel = 0; };
  const up = (e) => { if (!g) return; const { moved, v: sp, pt, ph: from } = g; g = null; host.classList.remove('dragging'); wait();
    if (moved) { goal = Math.round(ph + (performance.now() - pt < 90 ? Math.max(-2.4, Math.min(2.4, sp * 0.3)) : 0));
      const base = Math.round(from), d = ph - from; if (goal === base && Math.abs(d) > 0.12) goal = base + Math.sign(d); // a short drag still turns one photo
      return; }
    if (e.type !== 'pointerup') return;
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / cssU; // click a side to bring that photo forward
    goal = Math.round(goal) + (x < -0.5 ? -1 : 1); };
  const evs = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]];
  evs.forEach(([n, f]) => host.addEventListener(n, f));
  return {
    maxDpr: 1.5,
    resize(w, h, dpr) { W = canvas.width = Math.round(w * dpr); H = canvas.height = Math.round(h * dpr); cssU = Math.min(w / 2.16, h / 1.72); U = cssU * dpr; gl.viewport(0, 0, W, H); },
    frame(t, i) {
      T = t; const dt = Math.min(0.033, t - prev || 0.016); prev = t; if (tex.length < N) return;
      if (!born) { born = t; wait(); canvas.dataset.ready = '1'; host.classList.add('live'); }
      if (!g && t > next) { goal = Math.round(goal) + 1; wait(); }
      if (!g) { vel += ((goal - ph) * 11 - vel * 6.2) * dt; ph += vel * dt; }
      const f = ((Math.round(ph) % N) + N) % N; if (f !== front) { front = f; signal({ kind: 'tint', next: f }); host.dataset.front = f; }
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.uR, W, H); gl.uniform1f(u.uU, U); gl.uniform1f(u.uT, t); gl.uniform2f(u.uL, i.lx, i.ly); gl.uniform1f(u.uO, Math.min(1, (t - born) / 0.8));
      const order = PHOTOS.map((_, k) => ({ k, th: (k - ph) * STEP })).sort((m, n) => Math.cos(m.th) - Math.cos(n.th));
      for (const m of [1, 0]) { gl.uniform1f(u.uM, m); for (const o of order) { gl.bindTexture(gl.TEXTURE_2D, tex[o.k].t); gl.uniform1f(u.uA, tex[o.k].a); gl.uniform1f(u.uTh, o.th); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2); } }
    },
    note(e) { if (e.kind === 'turn') { goal = Math.round(goal) + e.by; wait(); } },
    destroy() { dead = true; evs.forEach(([n, f]) => host.removeEventListener(n, f)); host.classList.remove('live'); tex.forEach((x) => gl.deleteTexture(x.t)); gl.deleteBuffer(b); gl.deleteProgram(p); loseContext(gl); },
  };
}
