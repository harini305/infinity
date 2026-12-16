import { getGL, program, buffer, loseContext, impulses } from './gl';
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
// Evening silk: wide translucent ribbons, like the flowing strands of the logo, drifting behind the hero.
const FS = `precision highp float;
uniform vec2 uR;uniform float uT;uniform vec2 uL;uniform vec3 uP;uniform vec4 uB;uniform vec4 uI[4];uniform vec3 uS,uG;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);
 float s=uR.y;vec2 p=px/s;float asp=uR.x/uR.y;float X=p.x/asp;
 vec2 m=uP.xy*vec2(asp,1.);
 vec3 night=vec3(.078,.118,.275);
 vec3 col=mix(night*.93,vec3(.105,.152,.335),smoothstep(0.,1.,p.y*.45+X*.55));
 float rip=0.;
 for(int k=0;k<4;k++){float a=uT-uI[k].z;if(a>0.&&a<5.){float d=length(p-uI[k].xy*vec2(asp,1.))-a*.32;rip+=.035*exp(-d*d*38.)*(1.-a/5.);}}
 float lift=.075*uP.z*exp(-dot(p-m,p-m)*3.5);
 for(int i=0;i<3;i++){
  float f=float(i),z=.5+f*.35,t=uT*(.085+f*.02);
  float x=X*(3.1-f*.35)+f*1.9+uL.x*.16*z;
  float c=.80-f*.20-X*.34+.15*sin(x+t)+.06*sin(x*2.1-t*1.4+f)+uL.y*.022*z-lift*z+rip*z;
  float w=.155+.075*sin(x*1.15-t*.9+f*2.2);
  float v=(p.y-c)/w;
  float body=smoothstep(1.,.45,abs(v));
  float fold=.5+.5*sin(v*2.3+x*1.35+t*1.2+rip*30.);
  float strand=.5+.5*cos(v*9.4);
  float sheen=pow(fold,5.);
  vec3 silk=mix(vec3(.125,.175,.385),uS,fold*.75+strand*.10);
  silk+=uG*sheen*(.13+.10*uP.z*exp(-dot(p-m,p-m)*5.));
  col=mix(col,silk,body*(.34+.10*f));
 }
 vec2 bc=(uB.xy+uB.zw)*.5,bs=(uB.zw-uB.xy)*.5;vec2 e=max(abs(px-bc)-bs,0.)/s;
 col=mix(mix(night,col,.42),col,smoothstep(0.,.30,length(e)));
 col+=(h(gl_FragCoord.xy)-.5)/170.;
 gl_FragColor=vec4(col,1.);}`;
// The silk borrows the front photo's light: sunset, pool water, lamplight, rose dusk, spa, blue bar.
const TINT = [[.30, .37, .64, .95, .80, .52], [.17, .46, .62, .60, .94, .95], [.40, .37, .54, 1, .84, .60], [.44, .35, .62, 1, .70, .58], [.42, .36, .50, 1, .80, .62], [.24, .34, .74, .70, .78, 1]];
export function create(canvas, { mobile }) {
  const gl = getGL(canvas); if (!gl) throw new Error('no webgl');
  const { p, u } = program(gl, VS, FS); gl.useProgram(p);
  const b = buffer(gl, new Float32Array([-1, -1, 3, -1, -1, 3]));
  const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const imp = impulses(4), tint = [...TINT[0]]; let goal = TINT[0]; let T = 0, W = 1, H = 1, D = 1, box = [0, 0, 1, 1];
  return {
    maxDpr: mobile ? 1 : 1.25,
    resize(w, h, dpr) {
      W = canvas.width = Math.round(w * dpr); H = canvas.height = Math.round(h * dpr); D = dpr; gl.viewport(0, 0, W, H);
      const r = canvas.getBoundingClientRect(), c = canvas.parentElement.querySelector('[data-copy]')?.getBoundingClientRect();
      if (c) box = [(c.left - r.left) * D, (c.top - r.top) * D, (c.right - r.left) * D, (c.bottom - r.top) * D];
    },
    frame(t, i) {
      T = t; for (let k = 0; k < 6; k++) tint[k] += (goal[k] - tint[k]) * 0.018;
      gl.uniform3f(u.uS, tint[0], tint[1], tint[2]); gl.uniform3f(u.uG, tint[3], tint[4], tint[5]);
      gl.uniform2f(u.uR, W, H); gl.uniform1f(u.uT, t);
      gl.uniform2f(u.uL, i.lx, i.ly); gl.uniform3f(u.uP, i.x, i.y, i.on); gl.uniform4fv(u.uB, box); gl.uniform4fv(u.uI, imp.data);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    note(e) { if (e.kind === 'tint') goal = TINT[e.next]; },
    tap(x, y) { imp.push(x, y, T); },
    destroy() { gl.deleteBuffer(b); gl.deleteProgram(p); loseContext(gl); },
  };
}
