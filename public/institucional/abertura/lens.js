/* Infuser opening lens, copied verbatim from the client area bundle (infuser-mcp client-area/ui/components.js at
   f330c37c7, the lens module behind window.portalUI.lens). Only the wrapper is ours: it exposes the same function as
   window.infuserLens. Do not edit the minified body; refresh it from the client area instead. */
(function(){"use strict";
var lh={tileSize:260,logoScale:.62,finalScale:.9,logoOffset:[0,0],iconPlate:!1,keepPlate:!1,originalColors:!1,opticalDepth:1.15,dispersion:1.9,colorBleed:1.4,doubleBevel:1,bevelWidth:.15,corner:4.4,cornerPull:2.2,cornerWidth:2.4,cornerFocus:.55,edgeSmear:2.6,stretch:0,tilt:.3,bulge:1.1,specular:1,halo:0,shadow:1,ripple:.8,bounce:.06,response:.46,startSize:.18,startZoom:2.4,glide:2.5,present:2.7,drift:.1,swell:.45,focus:1,sheen:.9,lightTurn:1.15,hold:1.4,background:"#ecebe6",plateColor:"#ffffff",logoColor:"#0d5c46"},gC={light:lh,dark:{...lh,logoScale:.7,finalScale:1,iconPlate:!0,halo:1,shadow:0,ripple:.45,startZoom:1.7,drift:.05,opticalDepth:.8,bevelWidth:.2,dispersion:1,colorBleed:.5,corner:4.8,cornerPull:1.5,edgeSmear:1.2,tilt:0,cornerWidth:1.3,cornerFocus:.42,background:"#0a0a0a",plateColor:"#101012",logoColor:"#f4f1ea"}},uh='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill-rule="evenodd" d="M18 34 34 14h32l16 20-32 54ZM37 38h26L50 62Z"/></svg>',G=1024,ei=.75;function LC(e){return new Promise((a,t)=>{let l=new Image;e.startsWith("data:")||(l.crossOrigin="anonymous"),l.onload=()=>a(l),l.onerror=()=>t(new Error("lente: n\xC3\xA3o deu para carregar o logo")),l.src=e})}var hC=e=>e.trimStart().startsWith("<");function xC(e){let a=new DOMParser().parseFromString(e,"image/svg+xml").documentElement;if(!a||a.nodeName.toLowerCase()!=="svg")throw new Error("lente: SVG inv\xC3\xA1lido");let t=parseFloat(a.getAttribute("width")||""),l=parseFloat(a.getAttribute("height")||""),u=(a.getAttribute("viewBox")||"").split(/[\s,]+/).map(Number);u.length===4&&u[2]>0&&u[3]>0&&([t,l]=[u[2],u[3]]),t>0&&l>0||(t=l=100);let o=G/Math.max(t,l);a.setAttribute("width",String(Math.round(t*o))),a.setAttribute("height",String(Math.round(l*o)));let r=new XMLSerializer().serializeToString(a).replace(/currentColor/g,"#ffffff");return"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(r)}var ch=e=>hC(e)?xC(e):e;function SC(e,a,t){let l=document.createElement("canvas");l.width=l.height=G;let u=l.getContext("2d",{willReadFrequently:!0}),o=Math.min(G/a,G/t),r=(G-a*o)/2,f=(G-t*o)/2;u.drawImage(e,r,f,a*o,t*o);let d=u.getImageData(0,0,G,G).data,s=!0;for(let S=3;S<d.length;S+=388)if(d[S]<250){s=!1;break}let c=[d[0],d[1],d[2]],L=(S,I,v)=>Math.min(1,Math.max(0,(Math.hypot(S-c[0],I-c[1],v-c[2])/441-.08)/.2)),n=G,m=G,x=-1,y=-1;for(let S=0;S<G;S++)for(let I=0;I<G;I++){let v=(S*G+I)*4;(s?L(d[v],d[v+1],d[v+2])*255:d[v+3])>8&&(I<n&&(n=I),I>x&&(x=I),S<m&&(m=S),S>y&&(y=S))}if(x<0)throw new Error("lente: o logo est\xC3\xA1 vazio");let b=x-n+1,p=y-m+1,i=G*ei/Math.max(b,p),g=document.createElement("canvas");g.width=g.height=G;let h=g.getContext("2d",{willReadFrequently:!0});if(h.imageSmoothingQuality="high",h.drawImage(e,G/2-(n+b/2-r)*i,G/2-(m+p/2-f)*i,a*o*i,t*o*i),s){let S=h.getImageData(0,0,G,G),I=S.data;for(let v=0;v<I.length;v+=4)I[v+3]=Math.round(I[v+3]*L(I[v],I[v+1],I[v+2]));h.putImageData(S,0,0)}return g}function CC(e){let a=G*G,t=e.getContext("2d",{willReadFrequently:!0}).getImageData(0,0,G,G).data,l=1e20,u=new Float64Array(a),o=new Float64Array(a);for(let c=0;c<a;c++){let L=t[c*4+3]/255;if(L>=1)u[c]=0,o[c]=l;else if(L<=0)u[c]=l,o[c]=0;else{let n=.5-L;u[c]=n>0?n*n:0,o[c]=n<0?n*n:0}}let r=new Float64Array(G),f=new Float64Array(G+1),d=new Uint16Array(G);oh(u,r,d,f,l),oh(o,r,d,f,l);let s=new Float32Array(a);for(let c=0;c<a;c++)s[c]=(Math.sqrt(u[c])-Math.sqrt(o[c]))/G;return s}function oh(e,a,t,l,u){for(let o=0;o<G;o++)rh(e,o,G,a,t,l,u);for(let o=0;o<G;o++)rh(e,o*G,1,a,t,l,u)}function rh(e,a,t,l,u,o,r){u[0]=0,o[0]=-r,o[1]=r,l[0]=e[a];for(let f=1,d=0,s=0;f<G;f++){l[f]=e[a+f*t];let c=f*f;do{let L=u[d];s=(l[f]-l[L]+c-L*L)/(f-L)/2}while(s<=o[d]&&--d>-1);d++,u[d]=f,o[d]=s,o[d+1]=r}for(let f=0,d=0;f<G;f++){for(;o[d+1]<f;)d++;let s=u[d],c=f-s;e[a+f*t]=l[s]+c*c}}var Js=new Map;function IC(e){let a=Js.get(e);return a||(a=LC(ch(e)).then(t=>{let l=SC(t,t.naturalWidth||G,t.naturalHeight||G);return{canvas:l,sdf:CC(l)}}),Js.set(e,a),a.catch(()=>Js.delete(e))),a}var vC=`#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`,yC=`#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uCenter;      // centro, px do aparelho
uniform float uTile;       // lado do ladrilho, px do aparelho
uniform sampler2D uSdf;    // dist\xC3\xA2ncia com sinal, unidades da textura, + fora
uniform sampler2D uCol;    // cor pr\xC3\xA9-multiplicada, com mipmaps
uniform float uTexSize;
uniform float uBoxFrac;

uniform float uPlateScale; // tamanho da placa em rela\xC3\xA7\xC3\xA3o ao ladrilho
uniform float uShapeN;     // expoente da superelipse: 2 = c\xC3\xADrculo
uniform float uCornerN;    // expoente final, usado pelo fantasma
uniform float uOptics;     // 1 = refra\xC3\xA7\xC3\xA3o cheia, 0 = plano
uniform float uPlateAlpha; // 1 = vidro \xC3\xA0 mostra, 0 = s\xC3\xB3 o logo
uniform float uLogoHalf;   // meio lado do logo em unidades da placa (com o zoom)
uniform vec2 uLogoOff;     // centro do logo, unidades da placa
uniform float uBold;       // engorda do tra\xC3\xA7o, em meios lados do logo
uniform float uBlur;       // maciez da borda, unidades da placa
uniform float uFrost;      // leitoso dentro da gota nova
uniform float uDome;       // altura da lente
uniform float uDrop;       // 1 enquanto o vidro \xC3\xA9 gota redonda, 0 quando vira ladrilho
uniform float uPinch;      // estiramento da face para os cantos, na borda
uniform float uTilt;       // estiramento extra dos cantos da diagonal que sobe (0\xE2\u20AC\u201C1)
uniform float uRim;
uniform float uHalo;
uniform float uShadow;
uniform float uGhost;
uniform float uRipR;       // raio da onda, em placas
uniform float uRipA;
uniform float uBare;       // 1 quando o logo j\xC3\xA1 pode aparecer sem vidro (o fim)
uniform float uReach;      // largura da faixa da borda, unidades da placa
uniform float uCornerPull; // quanto os cantos puxam mais que os lados
uniform float uStreak;     // quanto um canto arrasta o conte\xC3\xBAdo ao longo da borda, em larguras de faixa
uniform float uWiden;      // quanto a faixa que dobra alarga para os cantos
uniform float uSlab;       // altura da placa sobre o logo, unidades da placa
uniform float uEtaSpread;  // espalhamento do \xC3\xADndice pelo espectro (vermelho mais alto)
uniform float uFocus;      // quanto para dentro, na diagonal, um canto foca
uniform float uFocusK;     // rapidez com que a vista volta do foco ao longo da faixa
uniform float uFocusSplit; // quanto o vermelho foca mais para dentro que o violeta
uniform float uRimLine;    // quanto da faixa a linha de vis\xC3\xA3o leva para virar para o foco
uniform float uCornerOn;   // 0 com o vidro redondo, 1 quando vira ladrilho
uniform float uDissolve;   // 0 \xE2\u2020\u2019 1 enquanto o vidro solta o logo
uniform float uGlow;       // cor espalhada na borda
uniform float uFaceDisp;   // separa\xC3\xA7\xC3\xA3o de cor lateral na face
uniform float uVivid;      // satura\xC3\xA7\xC3\xA3o da luz separada

uniform float uDisp;
uniform float uDouble;
uniform float uBevelW;
uniform float uSpec;
uniform float uIconPlate;
uniform float uUseColor;
uniform float uLightScene; // 1 = fundo claro, 0 = escuro
uniform float uLightGlass; // o mesmo para o que fica sob o vidro (a placa, quando h\xC3\xA1)
uniform float uKeep;       // 1 = o vidro assenta numa placa chapada em vez de sumir
uniform float uSheen;      // for\xC3\xA7a da faixa de luz na face
uniform float uSweep;      // posi\xC3\xA7\xC3\xA3o dessa faixa, em placas ao longo da diagonal
uniform float uLightAng;   // quanto a luz da borda girou, radianos

uniform vec3 uBg;
uniform vec3 uPlateCol;
uniform vec3 uLogoCol;

float px; // um pixel do aparelho em unidades da placa

vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }

// aa: tamanho de um pixel da tela em q, unidades da placa.
vec4 logoAt(vec2 q, float blur, float aa) {
  float L = uLogoHalf;
  float k = 0.5 * uBoxFrac / L;
  vec2 uv = vec2(0.5 + (q.x - uLogoOff.x) * k, 0.5 - (q.y - uLogoOff.y) * k);
  float d = texture(uSdf, uv).r / k;
  float w = 0.75 * aa + blur;
  float a = 1.0 - smoothstep(-w, w, d - uBold * L);
  vec3 c = uLogoCol;
  if (uUseColor > 0.5) {
    float lod = log2(max(1.0, w * k * uTexSize));
    vec4 c0 = textureLod(uCol, uv, lod);
    vec4 c1 = textureLod(uCol, uv, lod + 3.0);
    vec4 c2 = textureLod(uCol, uv, 7.0);
    c = c2.rgb / max(c2.a, 1e-4);
    c = mix(c, c1.rgb / max(c1.a, 1e-4), smoothstep(0.0, 0.06, c1.a));
    c = mix(c, c0.rgb / max(c0.a, 1e-4), smoothstep(0.02, 0.3, c0.a));
  }
  return vec4(c, a);
}

// Campo da superelipse. Devolve a dist\xC3\xA2ncia com sinal (unidades da placa, \xE2\u02C6\u2019 dentro); g = 1 na borda.
float shape(vec2 p, float scale, float n, out vec2 nOut, out float g, out vec2 dg) {
  vec2 pp = p / scale;
  vec2 a = max(abs(pp), vec2(1e-6));
  g = pow(pow(a.x, n) + pow(a.y, n), 1.0 / n);
  dg = sign(pp) * pow(a, vec2(n - 1.0)) * pow(max(g, 1e-6), 1.0 - n);
  float dgl = max(length(dg), 1e-6);
  nOut = dg / dgl;
  return (g - 1.0) / dgl * scale;
}

// Raio de curvatura (unidades da placa) do contorno da forma que passa por p.
float contourRadius(vec2 p, float scale, float n) {
  vec2 a = max(abs(p / scale), vec2(1e-4));
  vec2 a1 = pow(a, vec2(n - 1.0));
  vec2 a2 = pow(a, vec2(n - 2.0));
  float k = (n - 1.0) * (a2.x * a1.y * a1.y + a2.y * a1.x * a1.x) / pow(max(dot(a1, a1), 1e-30), 1.5);
  return scale / max(k, 1e-3);
}

// Para onde olha o vidro em x = s / bwF na borda arredondada: uma placa uSlab acima do logo, com
// quarto de c\xC3\xADrculo de raio bwF na beira. A linha de vis\xC3\xA3o reta dobra para dentro pela lei de Snell:
// a beira de fora olha mais fundo, e a vista volta \xC3\xA0 face ao longo da borda.
vec2 refractSample(float x, float bwF, float eta, float R, vec2 dirOut, vec2 p, float dome, float offMul) {
  float u = clamp(1.0 - x, 0.0, 0.995);
  float th = asin(u), thr = asin(u / eta);
  float z = uSlab + bwF * sqrt(1.0 - u * u);
  float off = offMul * z * tan(th - thr);
  off = off / (1.0 + off / (6.0 * R));
  return p - (dirOut * off + p * dome) * uOptics;
}

float gauss(float x, float c, float w) { float d = (x - c) / w; return exp(-0.5 * d * d); }
float band(float x, float a, float b, float w) { return smoothstep(a - w, a, x) * (1.0 - smoothstep(b, b + w, x)); }

// Espectro vis\xC3\xADvel, do vermelho (0) ao violeta (1).
float bump(float x, float c, float w) { float d = (x - c) / w; return exp(-0.5 * d * d); }
vec3 spectrum(float x) {
  return vec3(bump(x, 0.34, 0.2) + 0.08 * bump(x, 0.93, 0.05), bump(x, 0.58, 0.1), bump(x, 0.8, 0.11));
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  px = 2.0 / uTile;
  vec2 p = (gl_FragCoord.xy - uCenter) * px;

  vec4 lg = logoAt(p, uBlur, px);
  vec3 plain = mix(uBg, lg.rgb, lg.a * uBare);

  vec2 nOut, dg; float g;
  float sd = shape(p, uPlateScale, uShapeN, nOut, g, dg);
  float s = -sd;
  float bw = max(uBevelW, 0.004) * uPlateScale;
  float x = clamp(s / bw, 0.0, 1.0);
  float R = contourRadius(p, uPlateScale, uShapeN);
  vec2 pq = p * p;
  float diag = 4.0 * pq.x * pq.y / max((pq.x + pq.y) * (pq.x + pq.y), 1e-6);
  float tilt = mix(1.0 - uTilt, 1.0, smoothstep(-0.02, 0.02, p.x * p.y));
  float pinchPart = uPinch * min(g * g, 1.0) * diag * diag * tilt;
  float dome = uDome * (1.0 - min(g * g, 1.0)) + pinchPart;
  vec2 dirOut = normalize(mix(nOut, p / max(length(p), 1e-4), 0.2));
  // Os cantos curvam nos dois sentidos, ent\xC3\xA3o puxam o conte\xC3\xBAdo de mais fundo que os lados.
  float cornerness = max(smoothstep(0.1, 0.9, 4.0 * nOut.x * nOut.x * nOut.y * nOut.y), smoothstep(0.15, 0.75, diag));
  float offMul = 1.0 + 0.4 * max(uCornerPull - 1.0, 0.0) * tilt * cornerness * uCornerOn;
  // Em volta de um canto, todas as linhas de vis\xC3\xA3o se encontram num foco um pouco para dentro na diagonal.
  vec2 focus = sign(p) * (pow(0.5, 1.0 / uShapeN) - uFocus * 0.70710678) * uPlateScale;
  float focusW = tilt * cornerness * uOptics * uCornerOn;
  float bwF = max(uReach, 0.004) * (1.0 + uWiden * tilt * cornerness * uCornerOn);
  float xf = clamp(s / bwF, 0.0, 1.0);
  // Tamanho de um pixel depois da refra\xC3\xA7\xC3\xA3o, medido em fluxo de controle uniforme.
  vec2 qc = refractSample(xf, bwF, 1.5, R, dirOut, p, dome, offMul);
  float foot = max(max(length(dFdx(qc)), length(dFdy(qc))), 0.25 * px);

  // Fundo: o fantasma da antecipa\xC3\xA7\xC3\xA3o, a onda, a sombra leve e o halo.
  vec3 bg = uBg;
  vec3 lift = mix(uBg + vec3(0.06), mix(uBg, vec3(1.0), 0.55), uLightScene);
  if (uGhost > 0.001) {
    vec2 gn, gdg; float gg;
    float gsd = shape(p, 1.0, uCornerN, gn, gg, gdg);
    bg = mix(bg, lift, uGhost * 0.12 * (1.0 - smoothstep(-0.16, 0.14, gsd)));
    bg *= 1.0 - uGhost * 0.03 * uLightScene * exp(-max(gsd, 0.0) / 0.12) * step(0.0, gsd);
  }
  float outside = max(sd, 0.0);
  if (uRipA > 0.001) {
    float d0 = (uRipR - 1.0) * uPlateScale;
    float rx = (sd - d0) / 0.022;
    float ring = exp(-rx * rx);
    bg += uRipA * ring * (0.04 * (0.55 + 0.45 * dot(nOut, normalize(vec2(-0.5, 0.8))))) * mix(0.5, 1.0, uLightScene);
    bg -= uRipA * 0.016 * uLightScene * exp(-(rx - 1.6) * (rx - 1.6));
  }
  float shadowFall = max(sd, 0.0) / (0.9 * uPlateScale);
  bg *= 1.0 - uShadow * 0.03 * exp(-shadowFall * shadowFall) * step(0.0, sd);
  vec3 haloCol = mix(vec3(0.62, 0.69, 0.80), vec3(1.0), uLightScene);
  bg = mix(bg, haloCol, clamp(uHalo * (0.30 * exp(-outside / (0.025 * uPlateScale)) + 0.07 * exp(-outside / (0.12 * uPlateScale))), 0.0, 1.0) * step(0.0, sd));

  vec3 col = bg;
  float soft = px + uBlur * 0.8 + 0.06 * uDissolve * (1.0 - uKeep) * uPlateScale;
  if (sd < soft) {
    // Superf\xC3\xADcie de luz: um quarto de superelipse, plano na face e \xC3\xADngreme na borda.
    float y1 = 1.0 - x;
    const float K = 2.6;
    float base1 = max(1.0 - pow(y1, K), 1e-4);
    float db = min(pow(y1, K - 1.0) * pow(base1, 1.0 / K - 1.0), 25.0);
    // Um segundo degrau, mais baixo, logo dentro do primeiro desenha a linha fina de dentro.
    float s1 = bw * 0.62;
    float w2 = bw * 0.22;
    float t2 = clamp((s - s1) / w2, -1.0, 1.0);
    float dh2 = uDouble * bw * 0.16;
    float dd = dh2 * 0.5 * cos(t2 * 1.5707963) * 1.5707963 / w2 * step(abs(t2), 0.999);
    vec2 gDome = -uDome * 2.0 * g * dg * step(g, 1.0);
    vec2 grad = -(db + dd) * nOut + gDome;

    vec3 back = mix(uBg, uPlateCol, uIconPlate);
    vec3 liftG = mix(back + vec3(0.06), mix(back, vec3(1.0), 0.55), uLightGlass);
    float rblur = uBlur + 0.05 * length(qc - p) + min(uGlow * uOptics * (1.0 - xf) * foot / px, 0.04);

    // Cada comprimento de onda refrata pelo pr\xC3\xB3prio \xC3\xADndice: o que a borda puxa abre em cores e a face
    // fica n\xC3\xADtida. Nos cantos, as amostras tamb\xC3\xA9m se arrastam ao longo da borda.
    float cornerW = smoothstep(0.1, 0.9, 4.0 * nOut.x * nOut.x * nOut.y * nOut.y);
    float streak = 0.35 * uStreak * bw * mix(0.15, 1.0, cornerW) * pow(1.0 - xf, 1.5) * uOptics;
    vec2 tangent = vec2(-nOut.y, nOut.x);
    vec3 acc = vec3(0.0), wsum = vec3(0.0);
    for (int i = 0; i < 20; i++) {
      float lam = (float(i) + 0.5) / 20.0;
      float c = uDisp * (1.0 - 2.0 * lam);
      vec2 along = tangent * (streak * 2.0 * (fract(float(i) * 0.618034 + 0.31) - 0.5));
      float cf = uDisp * (1.0 - 2.0 * lam) * (lam > 0.5 ? 1.0 : 0.5);
      vec2 sp = refractSample(xf, bwF, 1.5 + uEtaSpread * c, R, dirOut, p + along,
                              dome + pinchPart * 0.3 * c, offMul);
      vec2 focusL = focus - sign(p) * (0.70710678 * uFocusSplit * c * uPlateScale);
      float wFocus = pow(1.0 - xf, uFocusK) * smoothstep(0.0, uRimLine * (1.0 + 0.6 * c), xf);
      sp = mix(sp, mix(p + along, focusL, wFocus), focusW);
      float faceOnly = smoothstep(0.7, 1.0, xf) * uOptics;
      sp *= 1.0 + uFaceDisp * cf * faceOnly;
      vec4 l = logoAt(sp, rblur + 0.12 * streak + uFaceDisp * 0.5 * max(c, 0.0) * faceOnly, foot);
      vec3 w = spectrum(lam);
      acc += mix(back, l.rgb, l.a) * w;
      wsum += w;
    }
    vec3 trans = acc / wsum;
    float tl = dot(trans, vec3(0.2126, 0.7152, 0.0722));
    trans = clamp(tl + (trans - tl) * (1.0 + uVivid * uOptics), 0.0, 1.0);
    // A gota nova \xC3\xA9 leitosa; a n\xC3\xA9voa s\xC3\xB3 clareia.
    float hazeLum = dot(trans, vec3(0.2126, 0.7152, 0.0722));
    float hazeGate = mix(1.0 - smoothstep(0.25, 0.75, hazeLum), smoothstep(0.25, 0.75, hazeLum), uLightGlass);
    trans = mix(trans, liftG, uFrost * 0.45 * hazeGate);

    float glassAmt = pow(1.0 - uDissolve, 1.5);
    float lit = uSpec * glassAmt;
    vec3 rimCol = mix(vec3(0.80, 0.87, 0.97), vec3(1.0), uLightGlass);

    // Fundo claro: a borda grossa brilha branca e macia sobre a face limpa, com um filete claro em cima
    // e \xC3\xA0 direita e uma silhueta escura e fina \xC3\xA0 esquerda e embaixo.
    float sc = uPlateScale;
    float tLum = dot(trans, vec3(0.2126, 0.7152, 0.0722));
    float lightOnly = smoothstep(0.35, 0.85, tLum);
    float hw = smoothstep(-0.85, 0.5, dot(nOut, rot(vec2(0.5, 0.866), uLightAng)));
    float tileBand = band(s, 0.016 * sc, 0.075 * sc, 0.022 * sc);
    float dropBand = (1.0 - smoothstep(0.06 * sc, 0.13 * sc, s)) * smoothstep(0.0, 0.004 * sc, s);
    float glow = mix(0.32 * tileBand, 0.75 * dropBand, uDrop) * lightOnly;
    float edgeLine = gauss(s, 0.005 * sc, 0.0045 * sc);
    float lip = gauss(s, 0.15 * sc, 0.007 * sc) * uDouble * (1.0 - uDrop);
    vec3 lightGlass = mix(trans, vec3(1.0), glow * glassAmt);
    lightGlass += (0.075 * hw * edgeLine + 0.06 * (0.4 + 0.6 * hw) * lip) * lit;
    lightGlass *= 1.0 - 0.05 * (1.0 - hw) * edgeLine * glassAmt * (1.0 - uDrop);
    lightGlass = mix(lightGlass, vec3(1.0), 0.55 * uDrop * glassAmt * edgeLine);

    // Fundo escuro: uma luz fria de borda que cresce para a beira \xC3\xADngreme, e um brilho pequeno.
    vec3 Nl = normalize(vec3(-grad, 1.0));
    float edge = 1.0 - Nl.z;
    vec2 ldir = rot(normalize(vec2(-0.62, 0.78)), uLightAng);
    float side = dot(nOut, ldir);
    float fres = pow(edge, 1.5);
    vec3 rim = rimCol * fres * (0.35 + 0.65 * max(side, -side * 0.8)) * uRim * 0.65;
    vec3 Hv = normalize(normalize(vec3(-0.45, 0.6, 0.66)) + vec3(0.0, 0.0, 1.0));
    float spc = pow(max(dot(Nl, Hv), 0.0), 140.0) * 0.8 * smoothstep(0.0, 0.25, y1);
    vec3 darkGlass = trans * (1.0 - 0.25 * fres) + (rim + vec3(spc)) * lit;
    darkGlass = mix(darkGlass, rimCol, uDrop * 0.4 * uSpec * (1.0 - smoothstep(0.0, 0.1 * uPlateScale, s)));
    vec3 glass = mix(darkGlass, lightGlass, uLightGlass);

    // Enquanto o vidro segura o logo, uma faixa de luz atravessa a face, mais forte perto da borda.
    float sweepD = dot(p / uPlateScale, normalize(vec2(0.8, 0.6))) - uSweep;
    float sheen = uSheen * glassAmt * exp(-sweepD * sweepD / 0.03) * (0.55 + 0.45 * (1.0 - x));
    glass = mix(glass, vec3(1.0), sheen * mix(0.22, 0.42, uLightGlass));

    float cov = clamp(0.5 - sd / soft, 0.0, 1.0);
    col = mix(bg, glass, cov);
  }

  vec3 outc = mix(plain, col, uPlateAlpha);
  outc += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(outc, 1.0);
}`;function fh(e){let a=e.getContext("webgl2",{antialias:!1,premultipliedAlpha:!1});if(!a)return null;let t=(x,y)=>{let b=a.createShader(x);if(a.shaderSource(b,y),a.compileShader(b),!a.getShaderParameter(b,a.COMPILE_STATUS))throw new Error(a.getShaderInfoLog(b)||"shader");return b},l=a.createProgram();if(a.attachShader(l,t(a.VERTEX_SHADER,vC)),a.attachShader(l,t(a.FRAGMENT_SHADER,yC)),a.linkProgram(l),!a.getProgramParameter(l,a.LINK_STATUS))throw new Error(a.getProgramInfoLog(l)||"program");a.useProgram(l),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW);let u=a.getAttribLocation(l,"aPos");a.enableVertexAttribArray(u),a.vertexAttribPointer(u,2,a.FLOAT,!1,0,0);let o={},r=a.getProgramParameter(l,a.ACTIVE_UNIFORMS);for(let x=0;x<r;x++){let y=a.getActiveUniform(l,x);o[y.name]=a.getUniformLocation(l,y.name)}let f=a.createTexture(),d=a.createTexture();a.uniform1i(o.uSdf,0),a.uniform1i(o.uCol,1);let s=!1,c=x=>{a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,x),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE)};function L(x){a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,f),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.texImage2D(a.TEXTURE_2D,0,a.R16F,G,G,0,a.RED,a.FLOAT,x.sdf),c(a.LINEAR),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,d),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,a.RGBA,a.UNSIGNED_BYTE,x.canvas),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.generateMipmap(a.TEXTURE_2D),c(a.LINEAR_MIPMAP_LINEAR),s=!0}function n(x,y,b,p){if(s){a.viewport(0,0,y,b),a.uniform2f(o.uCenter,y/2,b/2),a.uniform1f(o.uTile,p),a.uniform1f(o.uTexSize,G),a.uniform1f(o.uBoxFrac,ei);for(let i in x){let g=x[i];typeof g=="number"&&o[i]&&a.uniform1f(o[i],g)}a.uniform3fv(o.uBg,x.uBg),a.uniform3fv(o.uPlateCol,x.uPlateCol),a.uniform3fv(o.uLogoCol,x.uLogoCol),a.uniform2fv(o.uLogoOff,x.uLogoOff),a.drawArrays(a.TRIANGLES,0,3)}}function m(){a.getExtension("WEBGL_lose_context")?.loseContext()}return{setLogo:L,render:n,dispose:m}}var bC=1.1,Ws=.5,AC=e=>e.present+bC,Hf=e=>e<0?0:e>1?1:e,Yo=(e,a,t)=>e+(a-e)*t,Ke=(e,a,t)=>{let l=Hf((t-e)/(a-e));return l*l*(3-2*l)},$s=(e,a,t)=>{let l=Hf((t-e)/(a-e));return l*l*l*(l*(l*6-15)+10)};function zf(e){let a=e.replace("#","");a.length===3&&(a=a.replace(/./g,"$&$&"));let t=parseInt(a.slice(0,6),16)||0;return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}var dh=([e,a,t])=>.2126*e+.7152*a+.0722*t;function rl(e,a,t){if(e<=0)return 0;let l=2*Math.PI/a;if(t>=1)return 1-Math.exp(-l*e)*(1+l*e);let u=l*Math.sqrt(1-t*t);return 1-Math.exp(-t*l*e)*(Math.cos(u*e)+t*l/u*Math.sin(u*e))}var nh=new Map;function sh(e,a,t){let l=`${e}/${a}/${t}`,u=nh.get(l);if(u===void 0){let o=0,r=3;for(let f=0;f<40;f++){let d=(o+r)/2;rl(d,a,t)<e?o=d:r=d}nh.set(l,u=r)}return u}function wC(e,a,t=0){let l=a.present,u=a.keepPlate?1:0,o=1-a.bounce,r=rl(e+.01,a.response,o),f=sh(.85,a.response,o)-.01,d=sh(.92,a.response,o)-.01,s=rl(e-d,.4,1),c=1-Ke(.05,1,s),L=Ke(0,.08,e),n=a.drift*rl(e-.3,2.2,1),m=.25*rl(e,.7,1)+.75*$s(0,a.glide,e),x=rl(e-.5,2.4,1),y=rl(e-l,.95,1),b=rl(e-l-.05,.65,1),p=.15*a.bulge*(1-Ke(.4,.95,r)),i=(1+(a.startZoom-1)*(1-m))*(1-.045*x)*Yo(1,a.finalScale,y)*(1-.06*t),g=Yo(a.bevelWidth,Math.max(a.bevelWidth,.4),c),h=Yo(a.startSize,1,r)*(1+n)*(1+.14*b*(1-u))*(1-u*(.03*b+.06*t)),S=zf(a.background);return{uPlateScale:h,uShapeN:Yo(2,a.corner,s),uCornerN:a.corner,uOptics:1-Ke(.55,1,b),uPlateAlpha:u?L*(1-t):L*(1-Ke(.45,1,b)),uLogoHalf:a.logoScale*i,uLogoOff:[a.logoOffset[0]*i,a.logoOffset[1]*i],uKeep:u,uSheen:a.sheen,uSweep:Yo(-1.6,1.6,$s(.9,l-.1,e)),uLightAng:a.lightTurn*$s(.4,l+.4,e),uBold:a.swell*.03*(1-m),uBlur:a.focus*.05*(1-Ke(.3,.95,r))+.03*t,uFrost:a.focus*(1-Ke(.5,.95,r)),uPinch:.38*a.stretch*Ke(.1,.9,s)*Ke(.75,.97,m),uTilt:a.tilt,uDome:p,uDrop:c,uRim:1+.8*c,uHalo:a.halo*(.5+.5*c)*(1-u*b),uShadow:Math.max(a.shadow*Ke(.45,.8,r)*(1-Ke(0,.6,s)),.8*a.shadow*u*b),uGhost:Ke(0,.03,e)*(1-Ke(.04,.08,e)),uRipR:1+.9*Math.max(0,e-f),uRipA:a.ripple*Ke(f,f+.06,e)*Math.exp(-Math.max(0,e-f)/.6),uBare:(1-u)*Ke(l-.25,l,e)*(1-t),uReach:g*h,uCornerPull:a.cornerPull,uStreak:a.edgeSmear,uWiden:a.cornerWidth,uSlab:.3*a.opticalDepth,uEtaSpread:.06,uFocus:a.cornerFocus,uFocusK:1,uFocusSplit:.056*a.colorBleed,uRimLine:.09,uCornerOn:Ke(.35,1,s),uGlow:.012*a.colorBleed,uFaceDisp:.012*a.dispersion,uVivid:.85,uDissolve:b,uDisp:a.dispersion,uDouble:a.doubleBevel,uBevelW:g*(1-b),uSpec:a.specular,uIconPlate:a.iconPlate?1:0,uUseColor:a.originalColors?1:0,uLightScene:dh(S)>.5?1:0,uLightGlass:dh(a.iconPlate?zf(a.plateColor):S)>.5?1:0,uBg:S,uPlateCol:zf(a.plateColor),uLogoCol:zf(a.logoColor)}}function TC(e,a){let t=document.createElement("canvas");t.setAttribute("aria-hidden","true"),t.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block",e.appendChild(t);let l=null;try{l=fh(t)}catch(I){console.error(I)}if(!l)return t.remove(),null;let u=window.matchMedia("(prefers-reduced-motion: reduce)").matches,o=null,r=u?1.6:0,f=!u,d=0,s=0,c=!0,L=!1,n=!1,m=0,x=0;function y(I){m=0;let v=Math.min(.1,(I-x)/1e3);x=I;let{settings:A,loop:R,speed:T,time:Y}=a.current,Le=AC(A);if(Y!==void 0)f=!1,r=Y,s=Hf((Y-Le-Math.max(.05,A.hold))/Ws);else if(f&&o)if(d>0){d-=v;let ua=s;s=Hf(1-d/Ws),d<=0&&(d=0,s=0,r=0),(s!==ua||r===0)&&(c=!0)}else r+=v*T,r>=Le&&(r=Le,R?d=Math.max(.05,A.hold)+Ws:(f=!1,window.dispatchEvent(new Event("lens-settled")))),c=!0;if(c&&o&&l&&!n){let ua=Math.min(window.devicePixelRatio||1,2),wa=t.clientWidth,Va=t.clientHeight,Xa=Math.max(1,Math.round(wa*ua)),ne=Math.max(1,Math.round(Va*ua));(t.width!==Xa||t.height!==ne)&&(t.width=Xa,t.height=ne);let K=Math.min(A.tileSize,Math.min(wa,Va)/1.75);l.render(wC(Math.min(r,Le),A,s),Xa,ne,K*ua),c=!1}L&&f&&o&&!n&&(m=requestAnimationFrame(y))}function b(){m||!L||n||(x=performance.now(),m=requestAnimationFrame(y))}let p=new IntersectionObserver(([I])=>{L=I.isIntersecting,L?b():m&&(cancelAnimationFrame(m),m=0)});p.observe(e);let i=new ResizeObserver(()=>{c=!0,b()});i.observe(e);let g=I=>{I.preventDefault(),n=!0},h=()=>{n=!1;try{l=fh(t),l&&o&&l.setLogo(o)}catch(I){console.error(I)}c=!0,b()};t.addEventListener("webglcontextlost",g),t.addEventListener("webglcontextrestored",h);let S=()=>{r=0,f=!0,d=0,s=0};return{setLogo(I){o=I,l?.setLogo(I),u||S(),c=!0,b()},replay(){S(),c=!0,b()},invalidate(){c=!0,b()},dispose(){m&&cancelAnimationFrame(m),p.disconnect(),i.disconnect(),t.removeEventListener("webglcontextlost",g),t.removeEventListener("webglcontextrestored",h),l?.dispose(),t.remove()}}}var MC=["tileSize","logoScale","finalScale","logoOffset","iconPlate","keepPlate","originalColors","background","plateColor","logoColor","hold"];function ih(e){let a={};for(let t of MC)e[t]!==void 0&&Object.assign(a,{[t]:e[t]});return{settings:{...gC[e.look??"light"],...a,...e.tuning},loop:e.loop??!0,speed:e.speed??1,time:e.time}}function mh(e,a={}){let t=a,l={current:ih(t)},u,o=null,r="",f=!1;getComputedStyle(e).position==="static"&&(e.style.position="relative"),Object.assign(e.style,{overflow:"hidden",isolation:"isolate",cursor:"pointer",userSelect:"none"}),e.hasAttribute("role")||e.setAttribute("role","img");function d(){if(e.style.backgroundColor=l.current.settings.background,e.setAttribute("aria-label",t.label??"Vedra"),u!==null)return;let n=l.current.settings;o||(o=document.createElement("span"),o.setAttribute("aria-hidden","true"),e.appendChild(o));let m=n.tileSize*n.logoScale*n.finalScale*ei,x=`url("${ch(t.logo??uh)}") center / contain no-repeat`;o.style.cssText=`position:absolute;inset:0;margin:auto;display:block;width:${m}px;height:${m}px;max-width:40%;max-height:40%;background-color:${n.logoColor};-webkit-mask:${x};mask:${x}`}function s(){let n=t.logo??uh;n!==r&&(r=n,IC(n).then(m=>{!f&&r===n&&u?.setLogo(m)},m=>console.error(m)))}d();let c=new IntersectionObserver(([n])=>{n.isIntersecting&&(c.disconnect(),u=TC(e,l),u?s():d())},{rootMargin:"400px"});c.observe(e);let L=()=>u?.replay();return e.addEventListener("click",L),{update(n){t=n,l.current=ih(n),d(),u&&(s(),u.invalidate())},replay(){u?.replay()},destroy(){f=!0,c.disconnect(),e.removeEventListener("click",L),u?.dispose(),o?.remove()}}}
window.infuserLens=mh;})();
