const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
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
`;

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/(.)/g, '$1$1') : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const surfaces = new Set();
let ticking = false;

function tick(now) {
  surfaces.forEach((surface) => surface.frame(now));
  requestAnimationFrame(tick);
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${info}`);
  }
  return shader;
}

export class LiquidSurface {
  /**
   * A soft-body paint surface with tap-triggered water ripples.
   * Falls back gracefully to the CSS gradient behind the canvas if WebGL is unavailable.
   */
  constructor(canvas, { colors, seed = 1, hoverBoost = true, fps = 60 } = {}) {
    this.canvas = canvas;
    this.seed = seed;
    this.hoverBoost = hoverBoost;
    this.fps = fps;
    this.visible = true;
    this.ok = false;
    this.hover = 0;
    this.hoverTarget = 0;
    this.rippleStart = -100;
    this.lastFrame = 0;
    this.frameInterval = 1000 / fps;
    this.time = 0;

    const opts = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'default' };
    const gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    if (!gl) {
      canvas.classList.add('is-fallback');
      return;
    }
    this.gl = gl;

    try {
      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      const program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'Could not link program');
      }
      gl.useProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      this.program = program;
      this.loc = {
        uRes: gl.getUniformLocation(program, 'uRes'),
        uTime: gl.getUniformLocation(program, 'uTime'),
        uRipple: gl.getUniformLocation(program, 'uRipple'),
        uHit: gl.getUniformLocation(program, 'uHit'),
        uC1: gl.getUniformLocation(program, 'uC1'),
        uC2: gl.getUniformLocation(program, 'uC2'),
        uC3: gl.getUniformLocation(program, 'uC3'),
        uSeed: gl.getUniformLocation(program, 'uSeed'),
        uHover: gl.getUniformLocation(program, 'uHover'),
      };

      this.current = colors.map(hexToRgb);
      this.target = colors.map(hexToRgb);
      gl.uniform3fv(this.loc.uC1, this.current[0]);
      gl.uniform3fv(this.loc.uC2, this.current[1]);
      gl.uniform3fv(this.loc.uC3, this.current[2]);
      gl.uniform1f(this.loc.uSeed, (seed % 17) * 0.61 + 0.37);
      gl.uniform2f(this.loc.uHit, 0, 0);

      this.resize();
      this.attachObservers();
      surfaces.add(this);
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(tick);
      }
      this.ok = true;
    } catch (error) {
      console.warn('[Lustre] Liquid surface failed:', error);
      canvas.classList.add('is-fallback');
      this.ok = false;
    }
  }

  attachObservers() {
    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.canvas);
    }
    if ('IntersectionObserver' in window) {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            this.visible = entry.isIntersecting;
            if (entry.isIntersecting) this.lastFrame = 0;
          });
        },
        { rootMargin: '120px' }
      );
      this.intersectionObserver.observe(this.canvas);
    }
  }

  resize() {
    if (!this.ok) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    if (w === this.canvas.width && h === this.canvas.height) return;
    this.canvas.width = w;
    this.canvas.height = h;
    const gl = this.gl;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(this.loc.uRes, w, h);
    // Draw immediately so a resized card never flashes empty
    this.frame(performance.now(), true);
  }

  setColors(colors) {
    if (!this.ok) return;
    this.target = colors.map(hexToRgb);
  }

  setHover(value) {
    this.hoverTarget = value ? 1 : 0;
  }

  /**
   * Trigger the ripple. nx/ny are normalised from the top-left of the canvas (0..1).
   */
  ripple(nx = 0.5, ny = 0.52) {
    if (!this.ok) return;
    const gl = this.gl;
    const aspect = this.canvas.width / Math.max(1, this.canvas.height);
    const px = (nx - 0.5) * aspect;
    const py = (0.5 - ny);
    gl.uniform2f(this.loc.uHit, px, py);
    this.rippleStart = this.nowSeconds();
    this.lastFrame = 0;
  }

  nowSeconds() {
    return performance.now() / 1000;
  }

  frame(now, force = false) {
    if (!this.ok) return;
    if (!this.visible && !force) return;
    if (!force && now - this.lastFrame < this.frameInterval) return;
    this.lastFrame = now;

    this.time = now / 1000;
    const gl = this.gl;
    const dt = Math.min(0.05, Math.max(0.001, (now - (this.prevNow || now - 16)) / 1000));
    this.prevNow = now;

    const ease = 1 - Math.exp(-dt * 4.2);
    for (let i = 0; i < 3; i++) {
      for (let c = 0; c < 3; c++) {
        this.current[i][c] += (this.target[i][c] - this.current[i][c]) * ease;
      }
    }
    this.hover += (this.hoverTarget - this.hover) * (1 - Math.exp(-dt * 8));

    gl.uniform3fv(this.loc.uC1, this.current[0]);
    gl.uniform3fv(this.loc.uC2, this.current[1]);
    gl.uniform3fv(this.loc.uC3, this.current[2]);
    gl.uniform1f(this.loc.uTime, this.time);
    gl.uniform1f(this.loc.uHover, this.hover);

    const since = this.time - this.rippleStart;
    gl.uniform1f(this.loc.uRipple, since >= 0 && since < 4.5 ? since : -1);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy() {
    surfaces.delete(this);
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    const ext = this.gl?.getExtension('WEBGL_lose_context');
    ext?.loseContext();
  }
}
