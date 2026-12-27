(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var p=[{id:`marigold-hour`,no:`01`,name:`Marigold Hour`,code:`L-01`,hex:`#F2A31B`,family:`Sun-warmed yellow`,tone:`dark`,trio:[`#F2A31B`,`#DD5A2E`,`#0D6370`],description:`A slow, honeyed yellow that pours late-afternoon light across a room — and warms every neutral it meets.`,undertone:`Golden amber`,light:`South or west-facing rooms`,pairs:`Wild Fig, Lagoon`},{id:`terracotta-bloom`,no:`02`,name:`Terracotta Bloom`,code:`L-02`,hex:`#D95836`,family:`Sun-baked clay`,tone:`dark`,trio:[`#D95836`,`#F2B35C`,`#5B2438`],description:`Earthy and sun-baked, with a soft rosy edge. It brings the warmth of an old wall in a new light.`,undertone:`Burnt sienna`,light:`North-facing rooms & dining spaces`,pairs:`Oat Milk, Matcha Grove`},{id:`rosewater-clay`,no:`03`,name:`Rosewater Clay`,code:`L-03`,hex:`#E6A29C`,family:`Quiet blush`,tone:`dark`,trio:[`#E6A29C`,`#B4476A`,`#2F5D6B`],description:`A quiet, chalky blush that feels like linen at golden hour. Gentle enough for every wall, never plain.`,undertone:`Dusty rose`,light:`Bedrooms & soft morning light`,pairs:`Wild Fig, Oat Milk`},{id:`wild-fig`,no:`04`,name:`Wild Fig`,code:`L-04`,hex:`#7C2E50`,family:`Velvet aubergine`,tone:`light`,trio:[`#7C2E50`,`#E78A72`,`#F0BE63`],description:`A juicy, velvet plum with a red undertone. Moodier after dark, impossibly rich in low lamplight.`,undertone:`Wine & violet`,light:`Snugs, studies & evening rooms`,pairs:`Marigold Hour, Rosewater Clay`},{id:`cobalt-dream`,no:`05`,name:`Cobalt Dream`,code:`L-05`,hex:`#2A49C5`,family:`Electric ultramarine`,tone:`light`,trio:[`#2A49C5`,`#79B8EA`,`#F4B52E`],description:`A clear, saturated blue with a current running through it. Fresh by day, jewel-like under lamplight.`,undertone:`Ultramarine blue`,light:`Bright, social rooms`,pairs:`Marigold Hour, Oat Milk`},{id:`lagoon`,no:`06`,name:`Lagoon`,code:`L-06`,hex:`#0B6370`,family:`Deep sea teal`,tone:`light`,trio:[`#0B6370`,`#58B7A4`,`#F1C352`],description:`Cool, composed and quietly dramatic. A teal with real depth that makes daylight feel softer.`,undertone:`Blue-green`,light:`Any room, any hour`,pairs:`Terracotta Bloom, Marigold Hour`},{id:`matcha-grove`,no:`07`,name:`Matcha Grove`,code:`L-07`,hex:`#7C904B`,family:`Garden olive`,tone:`dark`,trio:[`#7C904B`,`#D8DFA4`,`#DB864C`],description:`A grounding, leafy green inspired by shaded gardens. Calming on its own, quietly fresh beside clay tones.`,undertone:`Warm moss`,light:`Kitchens, studies & garden rooms`,pairs:`Oat Milk, Terracotta Bloom`},{id:`oat-milk`,no:`08`,name:`Oat Milk`,code:`L-08`,hex:`#E7DAC2`,family:`Soft warm neutral`,tone:`dark`,trio:[`#E7DAC2`,`#C39C72`,`#6C5A4B`],description:`The quiet hero of the collection. A warm, oat-flecked neutral that makes every other colour feel at home.`,undertone:`Creamy beige`,light:`Every room, every light`,pairs:`Wild Fig, Cobalt Dream`}],h={matte:{name:`Velvet Matte`,sheen:.05},satin:{name:`Satin Glow`,sheen:.24},gloss:{name:`High Gloss`,sheen:.58}},te=`
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`,re=`
precision highp float;

varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform float uRipple;
uniform vec2 uHit;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform float uSeed;
uniform float uHover;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = m * p + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

float waveField(vec2 p) {
  float h = 0.0;
  for (int i = 0; i < 3; i++) {
    float tt = uRipple - float(i) * 0.17;
    if (tt > 0.0) {
      float d = distance(p, uHit);
      float radius = tt * (0.6 + float(i) * 0.022);
      float width = 0.058 + tt * 0.024;
      float x = (d - radius) / width;
      float env = exp(-x * x * 1.05);
      float decay = exp(-tt * 0.72) * exp(-d * 0.45) / (1.0 + float(i) * 0.5);
      h += cos(x * 5.2 + float(i) * 0.9) * env * decay;
    }
  }
  return h;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

  vec2 q = p;
  vec3 N = vec3(0.0, 0.0, 1.0);
  float h = 0.0;
  float fade = 1.0;
  float energy = 0.0;
  float plop = 0.0;
  float ripOn = step(0.0, uRipple);

  if (ripOn > 0.5) {
    float e = 0.0075;
    float hx = waveField(p + vec2(e, 0.0)) - waveField(p - vec2(e, 0.0));
    float hy = waveField(p + vec2(0.0, e)) - waveField(p - vec2(0.0, e));
    vec2 g = clamp(vec2(hx, hy) / (2.0 * e), -80.0, 80.0);
    fade = 1.0 - smoothstep(3.4, 4.4, uRipple);
    energy = exp(-uRipple * 0.5) * smoothstep(0.0, 0.035, uRipple);
    h = waveField(p) * fade;
    g *= fade;
    // Refract the pigment field through the wave
    q = p - g * 0.0092 * energy;
    // Surface normal tilted by the wave slope
    N = normalize(vec3(-g.x * 0.05 * energy, -g.y * 0.05 * energy, 1.0));
    vec2 dp = p - uHit;
    plop = exp(-uRipple * 6.5) * exp(-dot(dp, dp) * 130.0);
  }

  // Slow-mixing liquid pigment
  float t = uTime * 0.026;
  vec2 sp = q * 2.05 + vec2(uSeed * 3.1, uSeed * 1.7);
  vec2 warp = vec2(fbm(sp + vec2(t, -t * 0.6)), fbm(sp + vec2(5.2, 1.3) - t));
  float swirl = fbm(sp * 1.3 + warp * 1.45 + vec2(t * 0.7, 0.0));

  float diag = smoothstep(0.02, 0.98, vUv.y - 0.2 + (warp.x - 0.5) * 0.6 + (q.x / aspect) * 0.2);
  vec3 col = mix(uC1, uC2, diag);

  float vein = smoothstep(0.45, 0.84, fbm(sp * 1.65 + warp * 2.2 + vec2(3.1, 7.4) - t * 0.6));
  col = mix(col, uC3, vein * 0.4);

  float marble = smoothstep(0.36, 0.92, swirl);
  col = mix(col, col * 1.08 + uC3 * 0.06, marble * 0.24);

  // Soft studio light from the top-left
  float lum = 1.075 - (vUv.y * 0.72 + vUv.x * 0.28) * 0.25;
  col *= lum;

  // Broad wet sheen
  vec2 hp = (vUv - vec2(0.27, 0.85)) * vec2(aspect, 1.0);
  float sweep = exp(-dot(hp * vec2(1.45, 3.1), hp * vec2(1.45, 3.1)) * 5.2);
  col += vec3(1.0, 0.965, 0.9) * sweep * (0.12 + uHover * 0.07);

  if (ripOn > 0.5) {
    vec3 L = normalize(vec3(-0.52, 0.62, 0.6));
    vec3 V = vec3(0.0, 0.0, 1.0);
    vec3 H = normalize(L + V);
    float ndh = max(dot(N, H), 0.0);
    float ndl = dot(N, L);

    // Light and shade riding the wave flanks
    col *= 1.0 + ndl * 0.46;
    // Bright crests and deep troughs
    float crest = smoothstep(0.12, 0.7, h);
    float trough = smoothstep(0.1, 0.66, -h);
    col += vec3(1.0, 0.97, 0.92) * crest * 0.16 * energy;
    col *= 1.0 - trough * 0.22 * energy;
    // Crisp specular glints along the rings
    float spec = pow(ndh, 80.0) * 2.8 + pow(ndh, 16.0) * 0.42;
    col += vec3(1.0, 0.97, 0.9) * spec * energy;
    // The drop itself
    col = mix(col, col * 0.7 + uC3 * 0.3 + 0.16, plop * 0.85);
  }

  // Deepen the lower edge for legible labels
  col *= 1.0 - smoothstep(0.38, 0.0, vUv.y) * 0.25;

  // Gentle vignette
  vec2 ev = (vUv - 0.5) * vec2(1.0, 1.15);
  col *= 1.0 - dot(ev, ev) * 0.26;

  // Fine film grain
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.03;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;function i(e){let t=e.replace(`#`,``),n=parseInt(t.length===3?t.replace(/(.)/g,`$1$1`):t,16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}var a=new Set,o=!1;function s(e){a.forEach(t=>t.frame(e)),requestAnimationFrame(s)}function c(e,t,n){let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(`Shader compile error: ${t}`)}return r}var l=class{constructor(e,{colors:t,seed:n=1,hoverBoost:r=!0,fps:l=60}={}){this.canvas=e,this.seed=n,this.hoverBoost=r,this.fps=l,this.visible=!0,this.ok=!1,this.hover=0,this.hoverTarget=0,this.rippleStart=-100,this.lastFrame=0,this.frameInterval=1e3/l,this.time=0;let u={alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:`default`},d=e.getContext(`webgl`,u)||e.getContext(`experimental-webgl`,u);if(!d)e.classList.add(`is-fallback`);else{this.gl=d;try{let e=c(d,d.VERTEX_SHADER,te),r=c(d,d.FRAGMENT_SHADER,re),l=d.createProgram();if(d.attachShader(l,e),d.attachShader(l,r),d.linkProgram(l),!d.getProgramParameter(l,d.LINK_STATUS))throw Error(d.getProgramInfoLog(l)||`Could not link program`);d.useProgram(l),d.deleteShader(e),d.deleteShader(r);let u=d.createBuffer();d.bindBuffer(d.ARRAY_BUFFER,u),d.bufferData(d.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),d.STATIC_DRAW);let f=d.getAttribLocation(l,`aPos`);d.enableVertexAttribArray(f),d.vertexAttribPointer(f,2,d.FLOAT,!1,0,0),this.program=l,this.loc={uRes:d.getUniformLocation(l,`uRes`),uTime:d.getUniformLocation(l,`uTime`),uRipple:d.getUniformLocation(l,`uRipple`),uHit:d.getUniformLocation(l,`uHit`),uC1:d.getUniformLocation(l,`uC1`),uC2:d.getUniformLocation(l,`uC2`),uC3:d.getUniformLocation(l,`uC3`),uSeed:d.getUniformLocation(l,`uSeed`),uHover:d.getUniformLocation(l,`uHover`)},this.current=t.map(i),this.target=t.map(i),d.uniform3fv(this.loc.uC1,this.current[0]),d.uniform3fv(this.loc.uC2,this.current[1]),d.uniform3fv(this.loc.uC3,this.current[2]),d.uniform1f(this.loc.uSeed,n%17*.61+.37),d.uniform2f(this.loc.uHit,0,0),this.resize(),this.attachObservers(),a.add(this),o||(o=!0,requestAnimationFrame(s)),this.ok=!0}catch(t){console.warn(`[Lustre] Liquid surface failed:`,t),e.classList.add(`is-fallback`),this.ok=!1}}}attachObservers(){`ResizeObserver`in window&&(this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(this.canvas)),`IntersectionObserver`in window&&(this.intersectionObserver=new IntersectionObserver(e=>{e.forEach(e=>{this.visible=e.isIntersecting,e.isIntersecting&&(this.lastFrame=0)})},{rootMargin:`120px`}),this.intersectionObserver.observe(this.canvas))}resize(){if(!this.ok)return;let e=this.canvas.getBoundingClientRect();if(e.width<2||e.height<2)return;let t=Math.min(window.devicePixelRatio||1,2),n=Math.round(e.width*t),r=Math.round(e.height*t);if(n===this.canvas.width&&r===this.canvas.height)return;this.canvas.width=n,this.canvas.height=r;let i=this.gl;i.viewport(0,0,n,r),i.uniform2f(this.loc.uRes,n,r),this.frame(performance.now(),!0)}setColors(e){this.ok&&(this.target=e.map(i))}setHover(e){this.hoverTarget=+!!e}ripple(e=.5,t=.52){if(!this.ok)return;let n=this.gl,r=this.canvas.width/Math.max(1,this.canvas.height),i=(e-.5)*r,a=.5-t;n.uniform2f(this.loc.uHit,i,a),this.rippleStart=this.nowSeconds(),this.lastFrame=0}nowSeconds(){return performance.now()/1e3}frame(e,t=!1){if(!this.ok||!this.visible&&!t||!t&&e-this.lastFrame<this.frameInterval)return;this.lastFrame=e,this.time=e/1e3;let n=this.gl,r=Math.min(.05,Math.max(.001,(e-(this.prevNow||e-16))/1e3));this.prevNow=e;let i=1-Math.exp(-r*4.2);for(let e=0;e<3;e++)for(let t=0;t<3;t++)this.current[e][t]+=(this.target[e][t]-this.current[e][t])*i;this.hover+=(this.hoverTarget-this.hover)*(1-Math.exp(-r*8)),n.uniform3fv(this.loc.uC1,this.current[0]),n.uniform3fv(this.loc.uC2,this.current[1]),n.uniform3fv(this.loc.uC3,this.current[2]),n.uniform1f(this.loc.uTime,this.time),n.uniform1f(this.loc.uHover,this.hover);let a=this.time-this.rippleStart;n.uniform1f(this.loc.uRipple,a>=0&&a<4.5?a:-1),n.drawArrays(n.TRIANGLES,0,3)}destroy(){a.delete(this),this.resizeObserver?.disconnect(),this.intersectionObserver?.disconnect(),(this.gl?.getExtension(`WEBGL_lose_context`))?.loseContext()}},u=`modulepreload`,d={},f={},ee=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},e=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=function(e,t){return new URL(e,t).href}(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=i.pathname.endsWith(`.css`);return ee(d,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?f[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:u,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete f[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(f[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},m=(e,t=document)=>t.querySelector(e),t=(e,t=document)=>Array.from(t.querySelectorAll(e)),g=(e,t,n)=>Math.min(n,Math.max(t,e)),_=window.matchMedia(`(prefers-reduced-motion: reduce)`),v=3,n=p[0].id,ne=new Map(p.map(e=>[e.id,e])),y=e=>ne.get(e)||p[0],b=n,x=`matte`,S=new Set,C=!1,w=0,r=m(`#palette-grid`);r.innerHTML=p.map(e=>`
    <button
      type="button"
      class="swatch"
      data-id="${e.id}"
      data-tone="${e.tone}"
      aria-pressed="false"
      aria-label="${e.name}, ${e.family.toLowerCase()}. Tap to ripple and select."
      style="--sw-color: ${e.hex}"
    >
      <canvas class="swatch__canvas" aria-hidden="true"></canvas>
      <span class="swatch__scrim" aria-hidden="true"></span>
      <span class="swatch__no" aria-hidden="true">${e.no}</span>
      <span class="swatch__check" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
      </span>
      <span class="swatch__hint" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="2.2" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="10" />
        </svg>
        Tap to ripple
      </span>
      <span class="swatch__meta">
        <span class="swatch__family">${e.family}</span>
        <span class="swatch__name">${e.name}</span>
        <span class="swatch__code">${e.code} · Velvet Matte</span>
      </span>
    </button>
  `).join(``);var T=m(`#room-swatches`);T.innerHTML=p.map(e=>`
    <button
      type="button"
      class="room-chip"
      data-id="${e.id}"
      aria-pressed="false"
      style="--c: ${e.hex}"
      title="${e.name}"
    >
      <span class="room-chip__dot" aria-hidden="true"></span>
      <span class="room-chip__name">${e.name}</span>
    </button>
  `).join(``);var E=m(`#hero-stage`),ie={setColors(){}};e(async()=>{let{initHeroScene:e}=await import(`./hero3d-Djgz3zDE.js`);return{initHeroScene:e}},[],import.meta.url).then(({initHeroScene:e})=>{try{ie=e(m(`#hero-canvas`),E,y(b).trio)}catch(e){console.warn(`[Lustre] Hero scene could not start, showing fallback.`,e),E.classList.add(`is-fallback`)}}).catch(e=>{console.warn(`[Lustre] Hero scene failed to load, showing fallback.`,e),E.classList.add(`is-fallback`)});var ae=new Map,oe=t(`.swatch`,r);oe.forEach((e,t)=>{let n=m(`.swatch__canvas`,e),r=new l(n,{colors:y(e.dataset.id).trio,seed:t+1,fps:45});if(ae.set(e.dataset.id,r),!r.ok)return;let i=0,a=e=>{let t=n.getBoundingClientRect();if(!t.width||!t.height)return;let a=g((e.clientX-t.left)/t.width,.04,.96),o=g((e.clientY-t.top)/t.height,.05,.92);r.ripple(a,o),i=performance.now()};e.addEventListener(`pointerenter`,e=>{e.pointerType!==`touch`&&r.setHover(!0)}),e.addEventListener(`pointerleave`,()=>r.setHover(!1)),e.addEventListener(`pointerdown`,e=>{(e.button===void 0||e.button===0)&&a(e)}),e.addEventListener(`click`,t=>{(t.detail===0||performance.now()-i>600)&&r.ripple(.5,.5),P(e.dataset.id)})});var se=m(`#hero-name`),ce=m(`#hero-dot`),le=m(`#hero-index`),ue=m(`#colour-story`),de=m(`#story-orb`),D=m(`#add-sample`),et=m(`#add-sample-label`),O=m(`.btn__plus`,D),tt=m(`.room-wall`),nt=m(`#room-sheen`),rt=m(`#room-badge-dot`),k=m(`#room-caption`),it=m(`#room-current-name`),at=m(`#room-current-finish`),A=t(`.room-chip`,T),j=t(`#room-finish button`);function M(e,t){e&&e.textContent!==t&&(e.textContent=t,!_.matches&&e.animate&&e.animate([{opacity:0,transform:`translateY(7px)`},{opacity:1,transform:`translateY(0)`}],{duration:420,easing:`cubic-bezier(0.2, 0.8, 0.2, 1)`}))}function N(){let e=S.has(b),t=S.size>=v;D.classList.toggle(`is-added`,e),O.textContent=e?`✓`:`+`,et.textContent=e?`In your sample bag`:t?`Sample bag full (3)`:`Add to sample bag`}function P(e,{force:t=!1}={}){let n=y(e);if(!n)return;let r=t||n.id!==b;b=n.id,document.documentElement.style.setProperty(`--active-color`,n.hex),ie.setColors(n.trio),M(se,n.name),ce.style.backgroundColor=n.hex,le.textContent=`${n.no} / ${String(p.length).padStart(2,`0`)}`,oe.forEach(e=>{let t=e.dataset.id===n.id;e.classList.toggle(`is-active`,t),e.setAttribute(`aria-pressed`,String(t))}),r&&function(e){ue.style.setProperty(`--story-color`,e.hex),M(m(`#story-code`),e.code),M(m(`#story-name`),e.name),M(m(`#story-desc`),e.description),M(m(`#story-undertone`),e.undertone),M(m(`#story-light`),e.light),M(m(`#story-pairs`),e.pairs),!_.matches&&de.animate&&de.animate([{transform:`scale(1) rotate(0deg)`},{transform:`scale(1.1) rotate(-7deg)`},{transform:`scale(1) rotate(0deg)`}],{duration:720,easing:`cubic-bezier(0.16, 1, 0.3, 1)`})}(n),tt.style.fill=n.hex,rt.style.backgroundColor=n.hex,it.textContent=n.name,k.textContent=`${n.name} · ${h[x].name}`,A.forEach(e=>{let t=e.dataset.id===n.id;e.classList.toggle(`is-active`,t),e.setAttribute(`aria-pressed`,String(t))}),N()}function F(e){P(p[(p.findIndex(e=>e.id===b)+e+p.length)%p.length].id)}function I(e){let t=h[e];t&&(x=e,j.forEach(t=>{let n=t.dataset.finish===e;t.classList.toggle(`is-active`,n),t.setAttribute(`aria-pressed`,String(n))}),nt.setAttribute(`opacity`,String(t.sheen)),at.textContent=t.name,k.textContent=`${y(b).name} · ${t.name}`)}A.forEach(e=>{e.addEventListener(`click`,()=>P(e.dataset.id))}),m(`#hero-prev`).addEventListener(`click`,()=>F(-1)),m(`#hero-next`).addEventListener(`click`,()=>F(1)),j.forEach(e=>{e.addEventListener(`click`,()=>I(e.dataset.finish))});var L=m(`#sample-bag`),R=m(`#bag-body`),z=m(`#bag-foot`),B=m(`#bag-count`),ot=`
  <div class="bag-empty">
    <span class="bag-empty__blob" aria-hidden="true"></span>
    <h3>Room for three colours.</h3>
    <p>Tap a swatch you love, add it to your bag, and we’ll post you the real thing to try at home.</p>
    <button class="btn btn--ink" id="bag-browse" type="button">Find your colour</button>
  </div>
`,st=`
  <div class="bag-success">
    <span class="bag-success__tick" aria-hidden="true">
      <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
    </span>
    <h3>Your colour edit is reserved.</h3>
    <p>Lovely choices. We’ll be in touch to confirm delivery — your hand-painted samples will arrive within 2–4 days.</p>
    <button class="btn btn--ink" id="bag-continue" type="button">Continue exploring</button>
  </div>
`;function V(){let e=S.size;if(m(`#bag-title-count`).textContent=String(e),C){R.innerHTML=st,z.innerHTML=``,z.hidden=!0;return}if(e===0){R.innerHTML=ot,z.innerHTML=``,z.hidden=!0;return}z.hidden=!1,R.innerHTML=Array.from(S).map(e=>{let t=y(e);return`
        <div class="bag-item">
          <span class="bag-item__dot" style="--c: ${t.hex}" aria-hidden="true"></span>
          <span class="bag-item__info">
            <small>${t.code} · Hand-painted sample</small>
            <strong>${t.name}</strong>
            <span>${t.family}</span>
          </span>
          <button
            class="bag-item__remove"
            type="button"
            data-remove="${t.id}"
            aria-label="Remove ${t.name} from sample bag"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      `}).join(``);let t=v-e;z.innerHTML=`
    <div class="bag__progress">
      <span>Your selection</span>
      <span>${e} of ${v} samples</span>
    </div>
    <p>${t>0?`You can add ${t} more ${t===1?`colour`:`colours`} to your edit, or reserve your samples now. Each is a complimentary 10ml hand-painted pot.`:`Your edit is complete. Three complimentary 10ml hand-painted pots will be mixed and posted to you.`}</p>
    <button class="btn btn--ink btn--full" id="bag-reserve" type="button">
      Reserve my samples
      <span class="btn__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </span>
    </button>
  `}function H({bump:e=!1}={}){let t=S.size;m(`#menu-bag-count`).textContent=String(t),m(`#footer-bag-count`).textContent=String(t),B.textContent!==String(t)&&(B.textContent=String(t),e&&!_.matches&&(B.classList.remove(`is-bumped`),B.offsetWidth,B.classList.add(`is-bumped`))),V(),N()}function U(){C=!1,V(),dt(),typeof L.showModal==`function`?L.open||L.showModal():L.setAttribute(`open`,``),document.documentElement.classList.add(`has-dialog`)}function W(){typeof L.close==`function`&&L.open?L.close():L.removeAttribute(`open`),document.documentElement.classList.remove(`has-dialog`)}m(`#open-bag`).addEventListener(`click`,U),m(`#bag-close`).addEventListener(`click`,W),t(`[data-open-bag]`).forEach(e=>e.addEventListener(`click`,U)),L.addEventListener(`close`,()=>{document.documentElement.classList.remove(`has-dialog`)}),L.addEventListener(`click`,e=>{e.target===L&&W()}),R.addEventListener(`click`,e=>{let t=e.target.closest(`[data-remove]`);if(t){let e=y(t.dataset.remove);S.delete(t.dataset.remove),C=!1,H(),m(`#bag-close`)?.focus(),$(`${e.name} removed from your sample bag`,`#8b9691`)}else e.target.closest(`#bag-browse`)?(W(),m(`#collection`).scrollIntoView({behavior:_.matches?`auto`:`smooth`})):e.target.closest(`#bag-continue`)&&e.target.closest(`#bag-continue`)&&(S.clear(),C=!1,W(),H())}),z.addEventListener(`click`,e=>{e.target.closest(`#bag-reserve`)&&(C=!0,V(),R.scrollTop=0,m(`#bag-continue`,R)?.focus())}),D.addEventListener(`click`,()=>{if(S.has(b)){U();return}if(S.size>=v){$(`Your bag already holds three samples — remove one to add another.`),U();return}let e=y(b);S.add(e.id),H({bump:!0}),$(`${e.name} added to your sample bag`,e.hex),!_.matches&&O.animate&&O.animate([{transform:`scale(0.6) rotate(-40deg)`},{transform:`scale(1.2) rotate(8deg)`},{transform:`scale(1)`}],{duration:520,easing:`cubic-bezier(0.16, 1, 0.3, 1)`})});var ct=m(`#site-header`),G=m(`#menu-toggle`),K=m(`#mobile-menu`),lt=m(`#main`),ut=m(`.site-footer`);function q(){ct.classList.toggle(`is-scrolled`,window.scrollY>12)}function J(e){document.body.classList.toggle(`menu-open`,e),G.setAttribute(`aria-expanded`,String(e)),G.setAttribute(`aria-label`,e?`Close menu`:`Open menu`),K.classList.toggle(`is-open`,e),K.setAttribute(`aria-hidden`,String(!e)),lt&&(lt.inert=e),ut&&(ut.inert=e)}function dt(){document.body.classList.contains(`menu-open`)&&J(!1)}window.addEventListener(`scroll`,q,{passive:!0}),q(),G.addEventListener(`click`,()=>{J(!document.body.classList.contains(`menu-open`))}),t(`a`,K).forEach(e=>e.addEventListener(`click`,()=>J(!1))),window.addEventListener(`keydown`,e=>{e.key===`Escape`&&document.body.classList.contains(`menu-open`)&&(J(!1),G.focus())}),window.addEventListener(`resize`,()=>{window.innerWidth>980&&dt()});var en=t(`.reveal`);if(`IntersectionObserver`in window&&!_.matches){let e=new IntersectionObserver(t=>{t.forEach(t=>{t.isIntersecting&&(t.target.classList.add(`is-visible`),e.unobserve(t.target))})},{threshold:.12,rootMargin:`0px 0px -6% 0px`});en.forEach(t=>e.observe(t))}else en.forEach(e=>e.classList.add(`is-visible`));var Y=m(`#consult-form`),X=m(`#consult-email`),Z=m(`#consult-status`),tn=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;Y.addEventListener(`submit`,e=>{e.preventDefault();let t=X.value.trim();tn.test(t)?(X.removeAttribute(`aria-invalid`),Y.classList.remove(`is-error`),Y.hidden=!0,Z.classList.remove(`is-error`),Z.classList.add(`is-success`),Z.textContent=`Lovely — we’ll be in touch at ${t} within 2 working days, with three shades to start with.`):(Y.classList.remove(`is-error`),Y.offsetWidth,Y.classList.add(`is-error`),Z.classList.remove(`is-success`),Z.classList.add(`is-error`),Z.textContent=`Please enter a valid email address — for example, you@home.com.`,X.setAttribute(`aria-invalid`,`true`),X.focus())}),X.addEventListener(`input`,()=>{Y.classList.contains(`is-error`)&&(Y.classList.remove(`is-error`),Z.classList.remove(`is-error`),Z.textContent=``,X.removeAttribute(`aria-invalid`))});var Q=m(`#toast`),nn=m(`#toast-text`),rn=m(`#toast-dot`);function $(e,t){nn.textContent=e,rn.style.backgroundColor=t||`var(--accent)`,Q.classList.add(`is-visible`),window.clearTimeout(w),w=window.setTimeout(()=>Q.classList.remove(`is-visible`),3300)}t(`[data-soon]`).forEach(e=>{e.addEventListener(`click`,()=>{$(`${e.dataset.soon} opens soon — book a colour consult to hear first.`,`#F4C468`)})}),I(`matte`),P(n,{force:!0}),H();