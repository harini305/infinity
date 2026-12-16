import { getGL, program, buffer, loseContext, impulses } from './gl';
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;
uniform vec2 uR;uniform float uT,uS;uniform vec2 uL;uniform vec4 uP;uniform vec4 uB;uniform vec4 uI[6];
float ca(vec2 p,float t){vec2 i=p;float c=1.;for(int n=0;n<4;n++){float f=t*(1.-(3.5/float(n+1)));i=p+vec2(cos(f-i.x)+sin(f+i.y),sin(f-i.y)+cos(f+i.x));c+=1./length(vec2(p.x/(sin(i.x+f)/.005),p.y/(cos(i.y+f)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
void main(){
 vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);vec2 p=px/uS;
 vec2 n=vec2(cos(p.x*2.1+uT*.7+p.y),sin(p.y*2.4-uT*.6+p.x*.7))*.035;float crest=0.;
 vec2 m=p-uP.xy*uR/uS;float md=length(m);n+=normalize(m+1e-4)*exp(-md*md*1.6)*(.05+.22*uP.w)*uP.z;
 for(int k=0;k<6;k++){float a=uT-uI[k].z;if(a>0.&&a<3.5){vec2 q=p-uI[k].xy*uR/uS;float d=length(q);float w=d-a*1.5;float e=exp(-w*w*14.)*(1.-a/3.5)*uI[k].w;n+=normalize(q+1e-4)*sin(w*16.)*e*.10;crest+=e*max(0.,cos(w*16.))*.35;}}
 vec2 f=p+n*2.2+uL*.16;
 vec2 tl=abs(fract(f*2.2)-.5);float line=smoothstep(.455,.49,max(tl.x,tl.y));
 vec2 id=floor(f*2.2);float v=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5);
 vec3 col=mix(vec3(.28,.74,.82),vec3(.38,.82,.88),v);col=mix(col,vec3(.62,.91,.94),line*.6);
 float c=ca(mod((p+n+uL*.05)*2.6,6.2831)-250.,uT*.55+20.);
 col+=vec3(.75,.85,.8)*clamp(c,0.,1.)*.55+crest;
 vec2 bc=(uB.xy+uB.zw)*.5,bs=(uB.zw-uB.xy)*.5;float keep=smoothstep(0.,uS*.9,length(max(abs(px-bc)-bs,0.)));
 col=mix(mix(col,vec3(.812,.918,.941),.88),col,keep);
 gl_FragColor=vec4(col,1.);}`;
export function create(canvas, { mobile }) {
  const gl = getGL(canvas); if (!gl) throw new Error('no webgl');
  const { p, u } = program(gl, VS, FS); gl.useProgram(p);
  const b = buffer(gl, new Float32Array([-1, -1, 3, -1, -1, 3]));
  const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const imp = impulses(6); let T = 0, W = 1, H = 1, D = 1, box = [0, 0, 1, 1];
  return {
    maxDpr: 1,
    resize(w, h, dpr) {
      D = dpr * (mobile ? 0.8 : 1); W = canvas.width = Math.round(w * D); H = canvas.height = Math.round(h * D); gl.viewport(0, 0, W, H);
      const r = canvas.getBoundingClientRect(), c = canvas.parentElement.querySelector('[data-copy]')?.getBoundingClientRect();
      if (c) box = [(c.left - r.left) * D, (c.top - r.top) * D, (c.right - r.left) * D, (c.bottom - r.top) * D];
    },
    frame(t, i) {
      T = t; gl.uniform2f(u.uR, W, H); gl.uniform1f(u.uT, t); gl.uniform1f(u.uS, 190 * D); gl.uniform2f(u.uL, i.lx, i.ly);
      gl.uniform4f(u.uP, i.x, i.y, i.on, i.speed); gl.uniform4fv(u.uB, box); gl.uniform4fv(u.uI, imp.data); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    tap(x, y) { imp.push(x, y, T, 1); },
    note(d) { if (d.kind === 'wake') imp.push(d.x, d.y, T, 0.5); },
    destroy() { gl.deleteBuffer(b); gl.deleteProgram(p); loseContext(gl); },
  };
}
