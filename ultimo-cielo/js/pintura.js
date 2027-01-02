// El "estudio de pintura": paletas por altura, material de gouache, cielo y filtro de pincel.
import * as T from '../vendor/three.module.min.js';
import { ruido, fbm, mezcla, acota, azar, paso01 } from './ruido.js';

T.ColorManagement.enabled = false; // se pinta directamente en colores de pantalla, como en una paleta

// ── Textura de pincel: R manchas, G trazo alargado, B grano, A manchas grandes
function texturaPincel() {
  const N = 256, d = new Uint8Array(N * N * 4), vu = (u, v, w) => fbm(u * 5 + w * 0.5, v * 40, 23, 3, 0), bu = (u, v, w) => mezcla(vu(u, v, w), vu(u - 1, v, w), paso01(0.75, 1, u)), ve = (u, v, w) => mezcla(bu(u, v, w), bu(u, v - 1, w), paso01(0.9, 1, v)); // los bordes casan
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, u = x / N, v = y / N;
    const w = fbm(u * 6, v * 6, 3, 3, 6) - 0.5;
    d[i] = fbm(u * 8 + w, v * 8 + w, 11, 5, 8) * 255;
    d[i + 1] = acota((ve(u, v, w) - 0.5) * 1.6 + 0.5, 0, 1) * 255;
    d[i + 2] = ruido(x * 0.9, y * 0.9, 31) * 255;
    d[i + 3] = fbm(u * 3, v * 3, 47, 5, 3) * 255;
  }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// ── Textura de detalle: R pinceladas superpuestas (tono), G su relieve, B grietas y estratos, A grano de lienzo
function texturaDetalle() {
  const N = 512, d = new Uint8Array(N * N * 4), T0 = new Float32Array(N * N).fill(0.5), H0 = new Float32Array(N * N), r = azar(77), m = n => ((n % N) + N) % N;
  for (let k = 0; k < 5200; k++) { // cada pincelada tapa a las anteriores
    const cx = r() * N, cy = r() * N, l = 9 + r() * 22, w = 3 + r() * 6, an = (fbm(cx / N * 4, cy / N * 4, 5, 3, 4) * 7 + r() * 0.9), co = Math.cos(an), si = Math.sin(an), to = 0.18 + r() * 0.64, R = Math.ceil(l + 2), h0 = r() * 0.25;
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const u = (x * co + y * si) / l, v = (-x * si + y * co) / w, q = u * u * u * u + v * v; if (q > 1) continue; const i = m(Math.round(cy + y)) * N + m(Math.round(cx + x)), cerda = ruido(v * 7 + k, u * 1.3, 3); if (q > 0.72 && cerda < 0.5) continue; T0[i] = to + (cerda - 0.5) * 0.30; H0[i] = h0 + (1 - q) * 0.4 + cerda * 0.38; }
  }
  const P = []; for (let k = 0; k < 90; k++) P.push([r() * N, r() * N]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; let a = 1e9, b = 1e9; const X = x + (fbm(x / N * 10, y / N * 10, 9, 3, 10) - 0.5) * 46, Y = (y + (fbm(x / N * 10, y / N * 10, 19, 3, 10) - 0.5) * 46);
    for (const [px, py] of P) { let dx = Math.abs(X - px), dy = Math.abs(Y - py); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy) * 1.9; const q = dx * dx + dy * dy; if (q < a) { b = a; a = q; } else if (q < b) b = q; }
    d[i * 4] = acota(T0[i], 0, 1) * 255; d[i * 4 + 1] = acota(H0[i], 0, 1) * 255; d[i * 4 + 2] = acota((Math.sqrt(b) - Math.sqrt(a)) / 13, 0, 1) * 255;
    d[i * 4 + 3] = acota(0.5 + (Math.sin(x / N * TAU * 128) * Math.sin(y / N * TAU * 128)) * 0.22 + (ruido(x * 0.7, y * 0.7, 3) - 0.5) * 0.5, 0, 1) * 255; }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const TAU = Math.PI * 2;

// ── Paletas: cada altura es un cuadro distinto
const P = (y, cen, med, hor, bri, luz, som, banda, niebla, estrellas) => ({ y, banda, niebla, estrellas, c: [cen, med, hor, bri, luz, som].map(h => new T.Color(h)) });
export const PALETAS_TIERRA = [
  P(0,    '#23809f', '#7cc4bd', '#ffdcab', '#ffad62', '#fff0cd', '#58618f', 0.42, 0.80, 0),
  P(900,  '#2377a0', '#7cc3c6', '#ffdcae', '#ffb06c', '#fff0d2', '#5c6499', 0.40, 0.72, 0),
  P(1700, '#14609a', '#4fb3bf', '#ffe7c4', '#ffc07f', '#fff2d8', '#4f66a0', 0.34, 0.62, 0),
  P(2700, '#0e4580', '#26a0a8', '#dff3d4', '#ffe0a0', '#fff6de', '#35609a', 0.28, 0.42, 0.05),
  P(3600, '#0b2a62', '#1f7fa5', '#b5ecdf', '#ffeec4', '#fffbea', '#2b5597', 0.22, 0.34, 0.25),
  P(4500, '#071540', '#18508f', '#8fd6f2', '#f2fbff', '#f6fbff', '#26468f', 0.16, 0.28, 0.6),
  P(5600, '#030822', '#0c2a66', '#63bdf2', '#ffffff', '#ffffff', '#1c3374', 0.10, 0.22, 0.95),
  P(6400, '#01030e', '#050f34', '#4aa6ef', '#ffffff', '#ffffff', '#14265c', 0.06, 0.18, 1),
];
let PALETAS = PALETAS_TIERRA, RADIO_MUNDO = [70000, 26000];
/** Cada planeta trae sus propios cuadros: lista de {y, banda, niebla, estrellas, colores}. */
export function usaPaletas(lista, astro = {}) {
  PALETAS = lista ? lista.map(l => P(l.y, ...l.c, l.banda, l.niebla, l.estrellas)) : PALETAS_TIERRA;
  RADIO_MUNDO = astro.radio || [70000, 26000];
  U.uLunaR.value = astro.cos || 0.9952; U.uLunaT.value.set(astro.tinte || '#fff2d1'); U.uLunaV.value = astro.siempre ? 1 : 0; U.uAnillo.value = astro.anillo || 0; U.uAgua.value.set(astro.agua || '#0b5578'); U.uBajo.value.set(astro.bajo || '#38ada8'); U.uAurFijo.value = astro.aurora || 0;
  const k = astro.cielo || {}; U.uSolT.value = k.sol || 0; U.uSolC.value.set(k.solC || '#ffffff'); U.uSolG.value = k.solG ?? 1; U.uDens.value = k.dens ?? 0.35; U.uMarT.value = astro.mar || 0; U.uFaro.value.w = 0; U.uPulF.value = 0;
  const L = k.lunas || []; U.uLunN.value = L.length; L.forEach((l, i) => { const d = new T.Vector3(...l.d).normalize(), c = new T.Color(l.c); U.uLunD.value[i].set(d.x, d.y, d.z, Math.cos(l.r)); U.uLunC.value[i].set(c.r, c.g, c.b, l.t || 0); });
  const a = k.aro, n = new T.Vector3(...(a ? a.n : [0, 1, 0])).normalize(); U.uAroN.value.set(n.x, n.y, n.z, a ? 1 : 0); if (a) { U.uAroA.value.set(a.a); U.uAroB.value.set(a.b); }
  const g = k.galaxia; if (g) { const d = new T.Vector3(...g.d).normalize(); U.uGal.value.set(d.x, d.y, d.z, g.r); U.uGalA.value.set(g.a); U.uGalB.value.set(g.b); } else U.uGal.value.w = 0;
}
const SOL = new T.Vector3(-0.62, 0.34, -0.71).normalize();
const LUNA = new T.Vector3(0.38, 0.55, -0.74).normalize();

export const U = { // uniforms compartidos por todo el mundo
  uCen: { value: new T.Color() }, uMed: { value: new T.Color() }, uHor: { value: new T.Color() }, uBri: { value: new T.Color() },
  uLuz: { value: new T.Color() }, uSom: { value: new T.Color() }, uSol: { value: SOL }, uLuna: { value: LUNA },
  uBanda: { value: 0.4 }, uDip: { value: 0 }, uNie: { value: 1 }, uEst: { value: 0 }, uCurva: { value: 0 },
  uT: { value: 0 }, uPin: { value: null }, uDet: { value: null }, uOjo: { value: new T.Vector3() }, uTorm: { value: 0 }, uAur: { value: 0 },
  uLunaR: { value: 0.9952 }, uLunaT: { value: new T.Color('#fff2d1') }, uLunaV: { value: 0 }, uAnillo: { value: 0 }, uAgua: { value: new T.Color('#0b5578') }, uBajo: { value: new T.Color('#38ada8') }, uAurFijo: { value: 0 },
  // Cielos ajenos: tipo de sol, lunas, anillo visto desde dentro, galaxia, densidad de estrellas
  uSolT: { value: 0 }, uSolC: { value: new T.Color('#fff') }, uSolG: { value: 1 }, uLunN: { value: 0 }, uLunD: { value: Array.from({ length: 5 }, () => new T.Vector4(0, 1, 0, 2)) }, uLunC: { value: Array.from({ length: 5 }, () => new T.Vector4()) },
  uAroN: { value: new T.Vector4(0, 1, 0, 0) }, uAroA: { value: new T.Color() }, uAroB: { value: new T.Color() }, uGal: { value: new T.Vector4(0, 1, 0, 0) }, uGalA: { value: new T.Color() }, uGalB: { value: new T.Color() }, uDens: { value: 0.35 }, uMarT: { value: 0 },
  // Luces del jugador: faro de la nave y onda del pulso
  uFaro: { value: new T.Vector4(0, 0, 0, 0) }, uFaroD: { value: new T.Vector3(0, 0, -1) }, uPulso: { value: new T.Vector4(0, 0, 0, 0) }, uPulF: { value: 0 },
};
export const colorTormenta = new T.Color('#4b5070');

export function ajustaPaleta(ojo, tormenta = 0) {
  const y = acota(ojo.y, 0, PALETAS[PALETAS.length - 1].y); let i = 0;
  while (i < PALETAS.length - 2 && y > PALETAS[i + 1].y) i++;
  const a = PALETAS[i], b = PALETAS[i + 1], t = acota((y - a.y) / (b.y - a.y), 0, 1);
  ['uCen', 'uMed', 'uHor', 'uBri', 'uLuz', 'uSom'].forEach((k, j) => {
    U[k].value.copy(a.c[j]).lerp(b.c[j], t);
    if (tormenta) U[k].value.lerp(colorTormenta, tormenta * (j < 4 ? 0.82 : 0.45));
  });
  U.uBanda.value = mezcla(a.banda, b.banda, t); U.uNie.value = mezcla(a.niebla, b.niebla, t) * (1 + tormenta * 5);
  U.uEst.value = mezcla(a.estrellas, b.estrellas, t); U.uTorm.value = tormenta;
  const R = mezcla(RADIO_MUNDO[0], RADIO_MUNDO[1], acota(y / 5600, 0, 1)); U.uCurva.value = 1 / (2 * R);
  U.uDip.value = Math.sin(Math.acos(R / (R + y + 1)));
  U.uAur.value = PALETAS === PALETAS_TIERRA ? acota((y - 4700) / 900, 0, 1) : U.uAurFijo.value; U.uOjo.value.copy(ojo);
}
/** La misma curvatura que aplica la GPU, para colocar marcadores en pantalla. */
export function dobla(p, ojo, out) { const dx = p.x - ojo.x, dz = p.z - ojo.z; return out.set(p.x, p.y - (dx * dx + dz * dz) * U.uCurva.value, p.z); }

const COMUN = /* glsl */`
uniform vec3 uCen,uMed,uHor,uBri,uLuz,uSom,uSol,uLuna,uOjo;
uniform float uBanda,uDip,uNie,uEst,uT,uTorm,uAur,uLunaR,uLunaV,uAnillo; uniform vec3 uLunaT,uAgua,uBajo,uFaroD; uniform sampler2D uPin,uDet; uniform float uSolG,uPulF; uniform vec4 uFaro,uPulso;
vec3 luces(vec3 base,vec3 N,vec3 w){ vec3 o=vec3(0.); if(uFaro.w>0.){ vec3 l=w-uFaro.xyz; float d=length(l); l/=d; o+=base*vec3(1.,.90,.70)*uFaro.w*(smoothstep(.84,.97,dot(l,uFaroD))*1.5*exp(-d*.0035)+.55*exp(-d*.028))*(.35+.65*max(dot(N,-l),0.)); } if(uPulF>0.) o+=(base*.6+vec3(.10,.38,.34))*exp(-abs(distance(w,uPulso.xyz)-uPulso.w)*.045)*uPulF; return o; }
vec3 cieloBase(vec3 d){
  float e=d.y+uDip;
  vec3 c=mix(uHor,uMed,smoothstep(0.,uBanda,e));
  c=mix(c,uCen,smoothstep(uBanda*.55,uBanda*2.6,e));
  float s=max(dot(d,uSol),0.);
  float cerca=exp(-abs(e)/(uBanda*.9));
  c=mix(c,uBri,pow(s,5.)*.62*cerca*(1.-uTorm)*uSolG);
  c=mix(c,uBri*1.05,pow(s,28.)*.55*(1.-uTorm)*uSolG);
  return c;
}
float aireEntre(float ya,float yb){ return .5*(exp(-max(ya,0.)/1500.)+exp(-max(yb,0.)/1500.))+.06; }
vec3 conAire(vec3 c,vec3 w){
  vec3 v=w-uOjo; float d=length(v);
  float n=1.-exp(-d*.00036*uNie*aireEntre(uOjo.y,w.y)*1.6);
  vec3 dir=v/max(d,.001);
  return mix(c,cieloBase(normalize(vec3(dir.x,max(dir.y,-uDip*.9-.02),dir.z))),clamp(n,0.,1.));
}`;
const CURVA = /* glsl */`uniform float uCurva; uniform vec3 uOjo; vec3 curvar(vec3 w){ vec2 d=w.xz-uOjo.xz; w.y-=dot(d,d)*uCurva; return w; }`;

const comparte = (extra = {}) => { const o = T.UniformsUtils.clone(T.UniformsLib.lights); Object.assign(o, U); for (const k in extra) o[k] = { value: extra[k] }; return o; };

/** Gouache: luz en tres tonos con borde irregular, sombras frías y aire delante.
 *  Un color de vértice con R>=2 se trata como luz propia (ventanas, fuego, balizas). */
export function gouache({ doble = false, hielo = 0, trazo = 1, color = '#ffffff', suelo = 0 } = {}) {
  return new T.ShaderMaterial({
    lights: true, vertexColors: true, side: doble ? T.DoubleSide : T.FrontSide,
    uniforms: comparte({ uHielo: hielo, uTrazo: trazo, uTinte: new T.Color(color), uDestello: 0, uSuelo: suelo }),
    vertexShader: /* glsl */`
#include <common>
#include <color_pars_vertex>
#include <shadowmap_pars_vertex>
varying vec3 vW,vN,vO; ${CURVA}
void main(){
  #include <color_vertex>
  #ifdef USE_INSTANCING_COLOR
  if(color.r>=1.9||color.b>=1.9) vColor=color; // las luces y la roca no se tiñen
  #endif
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  vO=position;
  vec4 worldPosition=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  worldPosition=instanceMatrix*worldPosition;
  #endif
  worldPosition=modelMatrix*worldPosition;
  #include <shadowmap_vertex>
  vW=worldPosition.xyz; vN=inverseTransformDirection(transformedNormal,viewMatrix);
  gl_Position=projectionMatrix*viewMatrix*vec4(curvar(vW),1.);
}`,
    fragmentShader: /* glsl */`
#include <common>
#include <packing>
#include <color_pars_fragment>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 vW,vN,vO; uniform float uHielo,uTrazo,uDestello,uSuelo; uniform vec3 uTinte; ${COMUN}
vec4 tri(vec3 p,vec3 w){ return texture2D(uDet,p.zy)*w.x+texture2D(uDet,p.xz)*w.y+texture2D(uDet,p.xy)*w.z; }
void main(){
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N;
  float dist=length(uOjo-vW); vec3 V=(uOjo-vW)/dist, base=vColor; bool roca=base.b>=1.9; if(roca) base.b-=2.; base*=uTinte;
  vec3 an=abs(N);
  vec2 uv=an.y>.6?vO.xz:(an.x>an.z?vO.zy:vO.xy);
  vec4 g=texture2D(uPin,uv*.021*uTrazo), h=texture2D(uPin,uv.yx*.0061*uTrazo+.3);
  if(vColor.r>=1.9){ gl_FragColor=vec4(conAire((vColor-vec3(2.,0.,0.))*(.92+.16*g.r),vW),1.); return; }
  // pincelada con relieve a dos escalas: la fina solo se ve de cerca
  vec3 w3=an*an*an; w3/=w3.x+w3.y+w3.z;
  float c1=exp(-dist*.0016), c2=exp(-dist*.016);
  vec4 m1=mix(vec4(.5),tri(vO*.021*uTrazo,w3),c1), m2=mix(vec4(.5),tri(vO*.115*uTrazo+.37,w3),c2);
  float pared=smoothstep(.80,.55,N.y)*(roca?1.:uSuelo), gri=mix(1.,m1.b,pared);
  float alt=m1.g*1.5+m2.g*.34+m1.b*pared*2.6+(roca||uSuelo>0.?m2.b*.5*c2:0.);
  { vec3 sx=dFdx(vW),sy=dFdy(vW),R1=cross(sy,N),R2=cross(N,sx); float dt=dot(sx,R1); vec3 gr=sign(dt)*(dFdx(alt)*R1+dFdy(alt)*R2); float ab=max(abs(dt),1e-5); gr/=ab; float lg=length(gr); gr*=min(1.,.75/max(lg,1e-4)); N=normalize(N-gr*(.55+.4*pared)*(1.-.5*uHielo)); }
  float l=dot(N,uSol)*.5+.5;
  l*=mix(.52,1.,getShadowMask());
  l+=(g.g-.5)*.20+(h.r-.5)*.16;
  float t1=smoothstep(.44,.52,l), t2=smoothstep(.70,.79,l);
  base*=1.+(g.r-.5)*.26+(h.a-.5)*.22+(m1.r-.5)*.46+(m2.r-.5)*.30+(m2.a-.5)*.14*c2; base*=mix(.58,1.,smoothstep(.0,.55,gri)); base=mix(base,base.grb*vec3(1.02,.98,.9),(m1.r-.5)*.16); base=mix(base,base.gbr,(h.r-.5)*.12);
  vec3 rebote=mix(uSom,uMed,.35+.35*N.y);
  vec3 sombra=base*mix(vec3(dot(rebote,vec3(.34))),rebote,.55)*1.16+uSom*.07;
  vec3 c=mix(sombra,base*mix(uLuz,uBri,.28)*.90,t1);
  c=mix(c,base*uLuz*1.12+uBri*.03,t2);
  float borde=pow(1.-max(dot(N,V),0.),3.);
  c=mix(c,mix(uMed,uBri,max(dot(-V,uSol),0.)),borde*(.22+.5*uHielo));
  if(uHielo>0.){ float e=pow(max(dot(reflect(-V,N),uSol),0.),18.); c+=uBri*e*.7*uHielo; c=mix(c,uHor,.22*uHielo*(1.-t1)); }
  c+=luces(base,N,vW); c=mix(c,vec3(1.,.97,.9),uDestello);
  gl_FragColor=vec4(conAire(c,vW),1.);
}`,
  });
}

/** Follaje y hierba: pinceladas sueltas que miran a la cámara pero se iluminan como la copa a la que pertenecen. */
export function materialHoja() {
  return new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: U,
    vertexShader: /* glsl */`
attribute vec4 aP; attribute vec4 aN; attribute vec3 aC; varying vec3 vW,vN,vC; varying vec2 vU; varying float vK,vR; ${CURVA} uniform float uT;
void main(){
  vec3 c=(modelMatrix*vec4(aP.xyz,1.)).xyz; float r=fract(sin(dot(aP.xz,vec2(12.98,78.23)))*43758.5), d=length(c-uOjo), k=floor(aN.w+.5);
  float s=aP.w*(k<.5?1.:smoothstep(900.,520.,d)); vec3 dv=normalize(c-uOjo), X=normalize(cross(dv,vec3(0.,1.,0.))), Y=k<.5?cross(X,dv):vec3(0.,1.,0.);
  vec2 q=position.xy; vU=q+.5; float vi=sin(uT*1.7+aP.x*.06+aP.z*.05+r*2.);
  if(k<.5){ float a=r*6.28+vi*.10; q=mat2(cos(a),-sin(a),sin(a),cos(a))*q*vec2(1.35,.85); c+=X*vi*.12*s; } else { q.y+=.5; q.x+=vi*.13*q.y; q*=vec2(1.5,.8+r*.5); }
  c+=(X*q.x+Y*q.y)*s; vW=c; vN=aN.xyz; vC=aC; vK=k; vR=r; gl_Position=projectionMatrix*viewMatrix*vec4(curvar(c),1.);
}`,
    fragmentShader: /* glsl */`
varying vec3 vW,vN,vC; varying vec2 vU; varying float vK,vR; ${COMUN}
void main(){
  vec4 p=texture2D(uDet,vU*.13+vR*7.); float so=0.;
  if(vK<.5){ vec2 q=(vU-.5)*2.; float e=dot(q,q)+(p.r-.5)*1.1; if(e>.82) discard; }
  else { float b=0.; for(int i=0;i<7;i++){ float f=float(i), x0=.12+.127*f+.06*sin(f*9.+vR*40.), le=.34*sin(f*5.+vR*60.), h=.55+.45*fract(f*.37+vR*3.); float y=vU.y/h; if(y<1.) b=max(b,step(abs(vU.x-x0-le*y*y*.5),.045*(1.-y*.85))); } if(b<.5) discard; so=1.-vU.y; }
  vec3 N=normalize(vN+vec3(p.r-.5,p.g-.4,p.b-.5)*.5); float l=dot(N,uSol)*.5+.5+(vR-.5)*.24+(p.g-.5)*.2; if(vK>.5) l=.60+(vR-.5)*.35-so*.28;
  vec3 b=vC*(1.+(vR-.5)*.34+(p.r-.5)*.3), rb=mix(uSom,uMed,.5); vec3 c=mix(b*mix(vec3(dot(rb,vec3(.34))),rb,.55)*1.1,b*mix(uLuz,uBri,.28)*.92,smoothstep(.42,.54,l)); c=mix(c,b*uLuz*1.18+uBri*.05,smoothstep(.68,.80,l));
  c+=luces(b,N,vW)*.8; vec3 V=normalize(uOjo-vW); c+=uBri*b*uSolG*pow(max(dot(-V,uSol),0.),4.)*.55;
  gl_FragColor=vec4(conAire(c,vW),1.);
}`,
  });
}

/** Nubes macizas de pincel: se deshilachan en el borde y se abren si entras en ellas. */
export function materialNube({ oscura = 0 } = {}) {
  return new T.ShaderMaterial({
    uniforms: { ...U, uOsc: { value: oscura }, uRayo: { value: 0 } },
    vertexShader: /* glsl */`
#include <common>
varying vec3 vW,vN; varying float vAlt; ${CURVA} uniform float uT;
void main(){
  vec3 p=position; vec4 w=vec4(p,1.); vec3 n=normal;
  #ifdef USE_INSTANCING
  w=instanceMatrix*w; n=mat3(instanceMatrix)*n;
  #endif
  w=modelMatrix*w; vN=normalize(mat3(modelMatrix)*n); vW=w.xyz; vAlt=position.y;
  gl_Position=projectionMatrix*viewMatrix*vec4(curvar(vW),1.);
}`,
    fragmentShader: /* glsl */`
#include <common>
varying vec3 vW,vN; varying float vAlt; uniform float uOsc,uRayo; ${COMUN}
void main(){
  vec3 N=normalize(vN), D=vW-uOjo; float dist=length(D); vec3 V=-D/dist;
  vec4 g=texture2D(uPin,(vW.xz+vW.yy*vec2(.7,-.6))*.0052), h=texture2D(uPin,(vW.xy+vW.zz*.5)*.0017);
  vec3 nv=vW*.011; vec4 b1=texture2D(uPin,nv.xy+nv.z*.7), b2=texture2D(uPin,nv.zy*1.1+nv.x*.6+.3), b3=texture2D(uDet,(vW.xy+vW.zz)*.0065);
  vec3 nb=vec3(b1.r-.5,b2.r-.5,b1.a-.5)+.5*vec3(b2.g-.5,b3.r-.5,b3.g-.4); N=normalize(N+nb*1.35*exp(-dist*.00028));
  float f=max(dot(normalize(vN),V),0.);
  if(f<(g.r*.5+b3.r*.35)*.72-.05) discard;
  float grano=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
  if(dist<75.&&grano>smoothstep(8.,75.,dist)) discard;
  float l=dot(N,uSol)*.5+.5; l+=(g.g-.5)*.22+(h.r-.5)*.26; l+=vAlt*.10;
  vec3 claro=mix(uLuz,vec3(1.),.35), medio=mix(mix(uLuz,uBri,.55),uSom,.18), osc=mix(uSom,uMed,.42)*1.08;
  vec3 c=mix(osc,medio,smoothstep(.34,.46,l)); c=mix(c,claro,smoothstep(.60,.70,l));
  float contra=pow(max(dot(-V,uSol),0.),6.)*(1.-smoothstep(.1,.65,f)); c=mix(c,uBri*1.12,contra*.9);
  c=mix(c,c*vec3(.33,.34,.46),uOsc); c+=uRayo*vec3(.75,.8,1.)*(.35+.65*g.r);
  gl_FragColor=vec4(conAire(c,vW),1.);
}`,
  });
}

/** Mar de nubes: una cubierta con huecos que se cierra a medida que la dejas abajo. */
export function materialCubierta() {
  return new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { ...U, uCub: { value: 0.5 } },
    vertexShader: /* glsl */`
varying vec3 vW; varying float vH; ${CURVA} uniform sampler2D uPin; uniform float uT,uCub;
void main(){
  vec4 w=modelMatrix*vec4(position,1.); vec2 q=w.xz+uT*vec2(3.,1.6);
  float a=texture2D(uPin,q*.00013).a, b=texture2D(uPin,q*.00052+.37).r, c=texture2D(uPin,q*.0021).r;
  float bolas=1.-abs(b*2.-1.); vH=a*.62+b*.25+c*.13;
  float k=smoothstep(1.-uCub-.22,1.-uCub+.30,vH);
  w.y+=k*(150.*bolas*bolas+110.*c+60.*a); vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(curvar(vW),1.);
}`,
    fragmentShader: /* glsl */`
varying vec3 vW; varying float vH; uniform float uCub; ${COMUN}
float alto(vec2 q){ float a=texture2D(uPin,q*.00013).a,b=texture2D(uPin,q*.00052+.37).r,c=texture2D(uPin,q*.0021).r,o=1.-abs(b*2.-1.); float k=smoothstep(1.-uCub-.22,1.-uCub+.30,a*.62+b*.25+c*.13); float lj=exp(-length(q-uT*vec2(3.,1.6)-uOjo.xz)*.00042); return k*(mix(90.,170.,lj)*o*o+mix(0.,74.,lj*lj)*c+560.*a); }
void main(){
  vec2 q=vW.xz+uT*vec2(3.,1.6); vec4 g=texture2D(uPin,q*.0042), h=texture2D(uPin,q*.0011);
  float lim=1.-uCub-.05; if(vH+(g.r-.5)*.16<lim) discard;
  vec3 D=vW-uOjo; float dist=length(D); 
  float grano=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
  if(dist<110.&&grano>smoothstep(10.,110.,dist)) discard;
  float p0=alto(q), px=alto(q+vec2(52.,0.)), pz=alto(q+vec2(0.,52.)); vec3 N=normalize(vec3((p0-px)*1.35,52.,(p0-pz)*1.35)); 
  bool abajo=uOjo.y<vW.y;
  float l=dot(N,uSol)*.72+.34+(g.r-.5)*.16+(h.r-.5)*.22; if(abajo) l=.30+(h.r-.5)*.5+(vH<lim+.10?.28:0.);
  vec3 claro=mix(uLuz,vec3(1.),.3), medio=mix(mix(uLuz,uBri,.35),uSom,.16), osc=mix(mix(uSom,uMed,.5),uLuz,.38);
  vec3 c=mix(osc,medio,smoothstep(.34,.48,l)); c=mix(c,claro,smoothstep(.62,.74,l));
  gl_FragColor=vec4(conAire(c,vW),1.);
}`,
  });
}

/** Mar: bajíos turquesa junto a las islas, espuma y camino de sol. Desde muy arriba se ven continentes y borrascas. */
export function materialMar(mapaAltura, medio) {
  return new T.ShaderMaterial({
    uniforms: { ...U, uMapa: { value: mapaAltura }, uMed2: { value: medio } },
    vertexShader: `varying vec3 vW; ${CURVA} void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*vec4(curvar(vW),1.); }`,
    fragmentShader: /* glsl */`
varying vec3 vW; uniform sampler2D uMapa; uniform float uMed2,uMarT; ${COMUN}
void main(){
  vec3 D=vW-uOjo; float dist=length(D); vec3 V=-D/dist;
  vec4 a=texture2D(uPin,vW.xz*.0019+uT*.0016), b=texture2D(uPin,vW.zx*.0061-uT*.0027), g=texture2D(uPin,vW.xz*.00021);
  vec2 m=vW.xz/uMed2*.5+.5; float prof=(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.)?texture2D(uMapa,m).r:0.;
  vec3 hondo=mix(uAgua,uMed*.55,.45), bajo=uBajo;
  float ola=a.r*.5+b.r*.3+g.r*.2; float lj=exp(-dist*.0006);
  vec3 c=mix(hondo*mix(1.,.84,lj),hondo*mix(1.06,1.24,lj),smoothstep(.40,.60,ola)); c=mix(c,hondo*1.55+uBajo*.10,smoothstep(.60,.68,ola)*.55*lj);
  c=mix(c,bajo*mix(vec3(1.),uLuz,.5),smoothstep(.18,.80,prof+(a.r-.5)*.25));
  float orilla=smoothstep(.84,.97,prof+(b.r-.5)*.3+sin(uT*.8+prof*30.)*.03); c=mix(c,uLuz,orilla*.85);
  vec3 N=normalize(vec3((a.r-.5)*.5,1.,(b.r-.5)*.5)); float fr=pow(1.-max(V.y,0.),4.);
  c=mix(c,cieloBase(normalize(vec3(-V.x,abs(V.y)*.8+.04,-V.z))),fr*.62);
  float s=pow(max(dot(reflect(-V,N),uSol),0.),26.); c=mix(c,uBri*1.1,smoothstep(.18,.5,s+(b.g-.5)*.35*step(.02,s))*.85*uSolG);
  if(uMarT>1.5) c=mix(c,cieloBase(normalize(vec3(-V.x+(a.r-.5)*.05,abs(V.y)+.02,-V.z))),.72); else if(uMarT>.5){ float gr=smoothstep(.50,.62,a.g*.55+b.r*.45+.04*sin(uT*.4+a.r*9.)); c=mix(uAgua*.55,mix(uBajo,vec3(1.,.95,.75),smoothstep(.62,.74,a.g*.55+b.r*.45))*1.15,gr); }
  c+=luces(c+.05,vec3(0.,1.,0.),vW)*.5;
  float lejos=smoothstep(3600.,6500.,length(vW.xz));
  float tierra=smoothstep(.53,.57,g.a*.75+a.a*.25)*lejos;
  c=mix(c,mix(vec3(.55,.58,.33),vec3(.83,.66,.42),smoothstep(.4,.6,a.r))*mix(uLuz,uMed,.3),tierra*.9);
  float borr=smoothstep(.50,.66,texture2D(uPin,vW.xz*.00009+texture2D(uPin,vW.xz*.00003).rg*.25).r)*smoothstep(1500.,3200.,uOjo.y);
  c=mix(c,mix(uLuz,vec3(1.),.4),borr*.8*smoothstep(2500.,7000.,length(vW.xz)));
  gl_FragColor=vec4(conAire(c,vW),1.);
}`,
  });
}

export function crearCielo() {
  const m = new T.Mesh(new T.SphereGeometry(1, 48, 32), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false, uniforms: U,
    vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
    fragmentShader: /* glsl */`
varying vec3 vD; ${COMUN}
float az(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
uniform float uSolT,uLunN,uDens; uniform vec3 uSolC,uAroA,uAroB,uGalA,uGalB; uniform vec4 uLunD[5],uLunC[5],uAroN,uGal;
void main(){
  vec3 d=normalize(vD); float e=d.y+uDip;
  float cz=atan(d.x,d.z); vec2 s=vec2(cz*.95493,d.y*2.2); vec4 a=texture2D(uPin,s*vec2(.5,.9)), b=texture2D(uPin,s*vec2(.3333333,1.7)+.2);
  vec3 q=normalize(d+vec3(0.,(a.g-.5)*.07+(b.r-.5)*.10,0.)*(1.-uEst*.7));
  vec3 c=cieloBase(q);
  float cir=smoothstep(.56,.74,b.r*.6+a.g*.4)*smoothstep(.02,.2,e)*(1.-smoothstep(.35,.9,e))*(1.-uEst); c=mix(c,mix(uHor,uBri,.35),cir*.42);
  float flag=0., vis=uEst*smoothstep(uBanda*.9,uBanda*2.6,e);
  if(uSolT<.5){ float sol=dot(d,uSol), r=.99915-.0004*uEst; c=mix(c,mix(uBri,vec3(1.,.98,.9),.55),smoothstep(r-.0012,r-.0006,sol+(a.r-.5)*.0006)*(1.-uTorm)); }
  if(uEst>0.){
    float br=0.,h=0.; vec3 G=normalize(vec3(.5,.35,.6)); float banda=exp(-pow(dot(d,G)*3.0,2.));
    for(int j=0;j<2;j++){ vec3 p=d*(j==0?46.:88.); vec3 i=floor(p); float k=az(i.xy+i.z*17.3+float(j)*41.); vec3 o=fract(p)-.5-(vec3(az(i.yz+3.),az(i.zx+5.),az(i.xy+9.))-.5)*.6; float t=(j==0?.15:.17)*(.45+1.1*pow(fract(k*313.),3.)); float b=step(j==0?.93:.90,k)*(smoothstep(t,t*.35,length(o))+.18*smoothstep(t*2.6,0.,length(o))); if(b>br){ br=b; h=k; } }
    // polvo de estrellas: miles de puntos finos que el pincel no borra
    for(int j=0;j<3;j++){ vec3 p=d*(j==0?130.:j==1?215.:330.); vec3 i=floor(p); float k=az(i.xy*1.31+i.z*7.7+float(j)*13.); vec3 o=fract(p)-.5-(vec3(az(i.yz+1.),az(i.zx+2.),az(i.xy+4.))-.5)*.5; float u=1.-uDens*(.20+banda*.75*(.4+a.r))*(j==2?1.1:.8); float t=.16+.22*fract(k*97.)*(j==0?1.:1.25); float b=step(u,k)*smoothstep(t,t*.3,length(o))*(.35+.65*fract(k*51.)); if(b>br){ br=b; h=k; flag=max(flag,step(.12,b)); } }
    float par=.78+.22*sin(uT*2.+h*900.);
    float via=banda*(.25+a.r*.9); c+=mix(vec3(.25,.24,.5),vec3(.72,.55,.72),b.r)*via*(.34+.5*max(uDens-.35,0.))*vis; c*=1.-smoothstep(.52,.72,b.g)*banda*.45*vis*step(.4,uDens);
    flag*=step(.25,vis); c+=mix(vec3(1.,.86,.66),vec3(.75,.88,1.),fract(h*71.))*br*par*vis*1.15;
  }
  if(uGal.w>0.){ // galaxia espiral cercana
    vec3 X=normalize(cross(uGal.xyz,vec3(.2,1.,.1))),Y=cross(X,uGal.xyz); float dl=dot(d,uGal.xyz);
    if(dl>.05){ vec2 k=vec2(dot(d,X),dot(d,Y)*2.1)/dl/uGal.w; k=vec2(k.x*.9+k.y*.28,k.y*.9-k.x*.4); float rr=length(k); if(rr<1.5){
      float an=atan(k.y,k.x), br=pow(.5+.5*cos(2.*(an-4.2*log(rr+.06)+uT*.004)),2.2); vec4 n=texture2D(uPin,k*.42), n2=texture2D(uPin,k*1.3+.3);
      float f=exp(-rr*2.6)*1.5*(.22+br*1.15)*(.55+.9*n.r)*smoothstep(1.5,.7,rr); f*=1.-.6*smoothstep(.55,.72,n2.g)*br*step(.16,rr); float nu=exp(-rr*rr*46.);
      vec3 gc=mix(uGalB,uGalA,exp(-rr*3.)); c+=(gc*f*1.25+mix(uGalA,vec3(1.),.6)*nu*1.3+vec3(1.,.5,.65)*smoothstep(.66,.78,n2.r)*br*exp(-rr*2.2)*.8)*max(vis,.25);
      float q=az(floor(k*130.)); vec2 o=fract(k*130.)-.5; float es=step(1.-.34*f,q)*smoothstep(.45,.1,length(o)); c+=vec3(1.,.95,.9)*es*.8*max(vis,.25); flag=max(flag,step(.2,es)); } }
  }
  if(uAroN.w>0.){ // anillo del planeta visto desde su superficie
    vec3 O=vec3(0.,1.,0.); float q=dot(d,uAroN.xyz), t=-dot(O,uAroN.xyz)/(abs(q)<1e-4?1e-4:q); if(t>0.){ float R=length(O+d*t); float ba=smoothstep(1.32,1.36,R)*smoothstep(2.9,2.75,R); if(ba>0.){ float f=texture2D(uPin,vec2(R*1.35,.37)).r*.6+texture2D(uPin,vec2(R*4.7,.71)).r*.4; f=smoothstep(.30,.66,f); f*=1.-.92*smoothstep(.035,.02,abs(R-2.08)); float gr=az(floor(vec2(R*260.,atan(d.x,d.z)*420.))); vec3 ac=mix(uAroA,uAroB,smoothstep(.3,.7,texture2D(uPin,vec2(R*2.1,.12)).g)); ac=mix(ac,uBri,.25*uSolG)*(.86+.28*gr); c=mix(c,ac,ba*(.22+.70*f)*smoothstep(-.01,.05,e)*mix(.62,.95,uEst)); flag*=1.-ba*f; } } }
  // soles raros
  if(uSolT>.5&&uSolT<5.5){ float so=dot(d,uSol); vec3 X=normalize(cross(uSol,vec3(0.,1.,0.))),Y=cross(X,uSol); vec2 k=vec2(dot(d,X),dot(d,Y)); float rr=length(k); if(so>0.){
    if(uSolT<1.5){ float R=.21, z=sqrt(max(0.,1.-rr*rr/R/R)); vec4 n=texture2D(uPin,k*2.1+uT*.0015), n2=texture2D(uPin,k*5.-uT*.002); vec3 s=mix(uSolC*.72,mix(uSolC,vec3(1.,.9,.6),.55),smoothstep(.36,.62,n.r*.6+n2.r*.4)*.8+z*.35); c=mix(c,s,smoothstep(R*1.015,R*.985,rr+(n2.g-.5)*.006)*.94); c+=uSolC*exp(-max(rr-R,0.)*9.)*.42*step(R,rr); flag*=step(R,rr); }
    else if(uSolT<2.5){ vec2 k2=k-vec2(.13+.02*sin(uT*.02),.075); float r2=length(k2); c+=uSolC*(exp(-rr*13.)*.5+exp(-r2*20.)*.4); c=mix(c,vec3(1.,.96,.82),smoothstep(.052,.047,rr+(a.r-.5)*.006)); c=mix(c,mix(uSolC,vec3(1.),.25),smoothstep(.030,.026,r2)); }
    else if(uSolT<3.5){ float es=exp(-abs(k.x)*60.)*exp(-abs(k.y)*7.)+exp(-abs(k.y)*60.)*exp(-abs(k.x)*7.); c+=uSolC*(es*.9+exp(-rr*18.)*.9); c=mix(c,vec3(.95,.99,1.),smoothstep(.022,.018,rr)); }
    else if(uSolT<4.5){ vec2 q=vec2(k.x*.95+k.y*.3,k.y*.95-k.x*.3); float ra=length(vec2(q.x,q.y*5.5)), R=.085, an=atan(q.y*5.5,q.x); vec4 n=texture2D(uPin,vec2(an*.9+uT*.03,ra*3.2)); float di=smoothstep(R*1.35,R*1.6,ra)*smoothstep(R*4.2,R*1.9,ra)*(.5+.9*n.r), ar=smoothstep(.020,.0,abs(rr-R*1.22))*(.7+.5*n.g), hu=smoothstep(R*1.06,R*.98,rr), fr=step(q.y,0.); c+=uSolC*exp(-max(rr-R,0.)*7.)*.30; c=mix(c,vec3(.01,.01,.03),hu); c+=mix(uSolC,vec3(1.,.95,.8),.45)*ar*1.1*step(R*.98,rr); c=mix(c,mix(uSolC,vec3(1.,.97,.85),smoothstep(R*3.,R*1.5,ra)),di*(rr<R*1.05?fr:1.)*.95); flag*=step(R*1.05,rr); }
    else { float R=.10, an=atan(k.y,k.x), co=exp(-max(rr-R,0.)*mix(9.,22.,texture2D(uPin,vec2(an*.64,.2)).r)); c+=mix(uSolC,vec3(1.),.5)*co*.9; c=mix(c,vec3(.02,.03,.07),smoothstep(R*1.01,R*.985,rr)); c+=vec3(1.,.97,.9)*exp(-length(k-vec2(-.072,.07))*60.)*1.2; flag*=step(R,rr); } } }
  for(int i=0;i<5;i++){ if(float(i)>=uLunN) break; vec4 L=uLunD[i]; float lu=dot(d,L.xyz); if(lu<L.w-.0006) continue; vec3 X=normalize(cross(L.xyz,vec3(0.,1.,0.))),Y=cross(X,L.xyz); float R=sqrt(1.-L.w*L.w); vec2 k=vec2(dot(d,X),dot(d,Y))/R; float rr=length(k), z=sqrt(max(0.,1.-rr*rr)), T=uLunC[i].w; vec3 P=vec3(k,z); vec2 uv=P.xy/(1.+z)+float(i)*.37; vec4 n=texture2D(uPin,uv*.45), n2=texture2D(uPin,uv*1.4);
    vec3 m=uLunC[i].rgb; if(T<.5) m*=mix(.62,1.08,smoothstep(.40,.60,n.r*.6+n2.r*.4)); else if(T<1.5){ float v=texture2D(uPin,vec2(k.y*.55+(n.r-.5)*.10+float(i)*.2,.4)).r; m=mix(m*.62,mix(m,vec3(1.,.95,.85),.5),smoothstep(.34,.64,v)); } else m=mix(m*.35,vec3(1.,.62,.25),smoothstep(.60,.70,n2.g)*.9);
    float il=dot(P,normalize(vec3(dot(uSol,X),dot(uSol,Y),.55)))+(n2.r-.5)*.25; m*=mix(vec3(.26,.28,.42),vec3(1.06),smoothstep(-.10,.35,il)); c=mix(c,mix(m,uMed,.20*(1.-uEst)),smoothstep(1.005,.985,rr)); flag*=step(1.,rr); }
  float lu=dot(d,uLuna), vl=max(smoothstep(.02,.6,uEst),uLunaV*.9); float rl=uLunaR;
  if(vl>0.&&lu>mix(rl-.01,1.-8.*(1.-rl),step(.01,uAnillo))){
    vec3 X=normalize(cross(uLuna,vec3(0.,1.,0.))),Y=cross(X,uLuna); float R=sqrt(1.-rl*rl); vec2 k=vec2(dot(d,X),dot(d,Y))/R; float rr=length(k);
    vec4 cr=texture2D(uPin,k*.19+.1), cr2=texture2D(uPin,k*.55); float z=sqrt(max(0.,1.-rr*rr));
    float il=dot(normalize(vec3(k,z)),normalize(vec3(-.75,.25,.55)))+(cr2.r-.5)*.35;
    vec3 mo=mix(vec3(.24,.27,.47),vec3(1.,.95,.82),smoothstep(-.05,.28,il)); mo*=mix(.72,1.05,smoothstep(.42,.58,cr.r*.7+cr2.r*.3)); mo*=uLunaT;
    if(uLunaV>0.) mo=mix(mo,c,.28*(1.-uEst));
    float ra=length(vec2(k.x*.94+k.y*.34,(k.y*.94-k.x*.34)*4.2)), frente=step(k.y*.94-k.x*.34,0.);
    c=mix(c,mo,smoothstep(1.01,.98,rr)*vl); c+=vec3(.5,.55,.7)*exp(-max(rr-1.,0.)*9.)*.16*vl*step(1.,rr);
    if(uAnillo>0.){ float an=smoothstep(1.35,1.4,ra)*smoothstep(2.35,2.25,ra)*(.45+.55*smoothstep(.35,.6,texture2D(uPin,vec2(ra*.9,.5)).r)); if(rr<1.) an*=frente; c=mix(c,uLunaT*mix(uBri,vec3(1.),.4),an*.75*uAnillo*vl); }
  }
  if(uAur>0.){
    float an=atan(d.x,d.z); an=abs(an)*.8+d.x*.9; for(int j=0;j<3;j++){ float fj=float(j);
      float cur=.10+.10*fj+.05*sin(an*3.+fj*2.+uT*.11)+.03*sin(an*9.-uT*.2);
      float pl=texture2D(uPin,vec2(an*1.1+fj*.3+uT*.004,.3)).g; float y=(e-cur)/.22;
      float v=smoothstep(0.,.06,y)*exp(-max(y,0.)*3.2)*(.35+1.3*pl)*smoothstep(-.3,.6,sin(an*1.3+fj*1.7));
      c+=mix(vec3(.16,.95,.62),vec3(.62,.25,.85),clamp(y*1.2,0.,1.))*v*.50*uAur; } }
  gl_FragColor=vec4(c,1.-flag*.9);
}` }));
  m.frustumCulled = false; m.renderOrder = -10; return m;
}

/** Halo aditivo: haces de baliza, auroras, térmicas, fuego y duendes rojos. */
export function materialLuz(color, { fuerza = 1, eje = 1, llama = 0, trazo = 0 } = {}) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    uniforms: { ...U, uColor: { value: new T.Color(color) }, uF: { value: fuerza }, uEje: { value: eje }, uLl: { value: llama }, uTr: { value: trazo } },
    vertexShader: /* glsl */`
#include <common>
varying vec2 vU; varying vec3 vW,vN,vK; ${CURVA}
void main(){ vU=uv; vK=vec3(1.); vec4 w=vec4(position,1.); vec3 n=normal;
  #ifdef USE_INSTANCING_COLOR
  vK=instanceColor;
  #endif
  #ifdef USE_INSTANCING
  w=instanceMatrix*w; n=mat3(instanceMatrix)*n;
  #endif
  w=modelMatrix*w; vW=w.xyz; vN=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*viewMatrix*vec4(curvar(vW),1.); }`,
    fragmentShader: /* glsl */`
varying vec2 vU; varying vec3 vW,vN,vK; uniform vec3 uColor; uniform float uF,uEje,uLl,uTr; ${COMUN}
void main(){ float a=texture2D(uPin,vec2(vU.x*2.,vU.y*1.2-uT*mix(.12,2.4,uLl))).r;
  float f=abs(dot(normalize(vN),normalize(uOjo-vW)));
  float k=mix(1.,pow(f,1.6+2.4*step(1.5,uEje)),min(uEje,1.))*(1.-smoothstep(.45,1.,vU.y))*smoothstep(0.,.03+.0*uLl,vU.y+uLl)*(.45+a*.95);
  float d=length(vW-uOjo); k*=exp(-d*.00012*uNie)*smoothstep(4.,mix(20.,170.,min(uEje,1.)),d); if(uTr>0.){ k*=smoothstep(.46,.66,texture2D(uPin,vec2(vU.x*.37-uT*.05,vU.y*.31+vU.x*.02)).r+.06)*smoothstep(30.,260.,d)*uTr; }
  gl_FragColor=vec4(uColor*vK*k*uF,1.); }`,
  });
}

// ── Filtro de pincel (Kuwahara orientado) + papel + viñeta
export class Lienzo {
  constructor(renderer) {
    this.r = renderer; this.calidad = 2;
    this.rt = new T.WebGLRenderTarget(4, 4, { depthBuffer: true, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mat = new T.ShaderMaterial({
      depthTest: false, depthWrite: false, defines: { RADIO: 3 },
      uniforms: { t: { value: this.rt.texture }, px: { value: new T.Vector2() }, uPin: U.uPin, uT: U.uT, uVel: { value: 0 }, uFlash: { value: 0 }, uDano: { value: 0 }, uFrio: { value: 0 }, uAsp: { value: 1.6 } },
      vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`,
      fragmentShader: /* glsl */`
varying vec2 v; uniform sampler2D t,uPin; uniform vec2 px; uniform float uVel,uFlash,uDano,uFrio,uAsp;
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
void main(){
  vec2 q=v; vec2 cen=v-.5; vec3 c;
#if RADIO>0
  float a=lum(texture2D(t,q+px*vec2(-1.5,0.)).rgb),b=lum(texture2D(t,q+px*vec2(1.5,0.)).rgb),e=lum(texture2D(t,q+px*vec2(0.,-1.5)).rgb),f=lum(texture2D(t,q+px*vec2(0.,1.5)).rgb);
  vec2 g=vec2(b-a,f-e); float mg=length(g); 
  float ang=texture2D(uPin,v*vec2(uAsp,1.)*1.3).r*6.28;
  vec2 dir=mg>.02?vec2(-g.y,g.x)/mg:vec2(cos(ang),sin(ang));
  vec2 X=dir*px*1.55,Y=vec2(-dir.y,dir.x)*px*.95;
  float mejor=1e9; vec3 sal=vec3(0.); float pes=0.;
  for(int k=0;k<4;k++){ vec2 sg=vec2(k==1||k==2?-1.:1.,k>1?-1.:1.); vec3 m=vec3(0.),s=vec3(0.);
    for(int i=0;i<=RADIO;i++)for(int j=0;j<=RADIO;j++){ vec3 w=texture2D(t,q+X*float(i)*sg.x+Y*float(j)*sg.y).rgb; m+=w; s+=w*w; }
    float n=float((RADIO+1)*(RADIO+1)); m/=n; s=abs(s/n-m*m); float va=s.r+s.g+s.b; float w=1./(1e-5+pow(va*220.,3.)); w=min(w,1e5); sal+=m*w; pes+=w; }
  c=sal/pes; vec4 og=texture2D(t,q); c=mix(og.rgb,c,og.a);
#else
  c=texture2D(t,q).rgb;
#endif
  vec4 p=texture2D(uPin,v*vec2(uAsp,1.)*2.6), p2=texture2D(uPin,v*vec2(uAsp,1.)*5.1);
  c*=1.+(p.r-.5)*.085+(p2.b-.5)*.045;
  float gris=lum(c); c=mix(vec3(gris),c,1.13); c=mix(c,c*c*(3.-2.*c),.24);
  float vi=dot(cen,cen); c=mix(c,c*vec3(.60,.62,.80),smoothstep(.16,.62,vi)*.62);
  c=mix(c,vec3(.93,.20,.13),uDano*smoothstep(.06,.5,vi)); c=mix(c,vec3(.02,.03,.08),uFrio*smoothstep(.55-uFrio*.62,.62,vi+uFrio*.2));
  c=mix(c,vec3(1.,.97,.9),uFlash);
  gl_FragColor=vec4(c,1.);
}` });
    this.esc = new T.Scene(); const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    const m = new T.Mesh(g, this.mat); m.frustumCulled = false; this.esc.add(m);
  }
  medida(w, h) { this.rt.setSize(w, h); this.mat.uniforms.px.value.set(1 / w, 1 / h); this.mat.uniforms.uAsp.value = w / h; }
  pon(cal) { this.calidad = cal; const R = [0, 2, 3][cal]; if (this.mat.defines.RADIO !== R) { this.mat.defines.RADIO = R; this.mat.needsUpdate = true; } }
  pinta(esc, cam) { this.r.setRenderTarget(this.rt); this.r.clear(); this.r.render(esc, cam); this.r.setRenderTarget(null); this.r.render(this.esc, this.cam); }
}
export function preparaPintura() { U.uPin.value = texturaPincel(); U.uDet.value = texturaDetalle(); }
export { T, SOL, LUNA, azar };
