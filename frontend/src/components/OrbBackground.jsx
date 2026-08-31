import { useEffect, useRef } from 'react';

const VERT = `#version 300 es
layout(location=0) in vec2 a_pos;
out vec2 v_uv;
void main(){
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;
const FRAG = `#version 300 es
precision highp float;
in  vec2 v_uv;
out vec4 fragColor;

uniform float u_time;
uniform vec2  u_res;
uniform float u_radius;
uniform float u_deform;
uniform float u_freq;
uniform float u_morphSpeed;
uniform float u_rotSpeed;
uniform float u_specular;
uniform float u_shininess;
uniform float u_glowStrength;
uniform vec3  u_colA;
uniform vec3  u_colB;
uniform vec3  u_glowA;
uniform vec3  u_glowB;
uniform float u_liqSpeed;
uniform float u_liqScale;
uniform float u_liqBright;
uniform float u_filament;
uniform float u_core;

mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }

float blobField(vec3 p){
  float t = u_time * u_morphSpeed;
  float f = u_freq;
  float d = 0.0;
  d += sin(p.x * 2.6 * f + t * 1.00);
  d += sin(p.y * 2.9 * f - t * 0.80 + 1.3);
  d += sin(p.z * 3.2 * f + t * 1.20 + 2.7);
  d += sin((p.x + p.z) * 2.2 * f - t * 0.90 + 4.1);
  d += sin((p.y - p.x) * 2.4 * f + t * 0.70 + 0.6);
  return d * 0.2;
}

float mapBlob(vec3 p){
  float t = u_time * u_rotSpeed;
  p.xy *= rot(t * 0.7);
  p.yz *= rot(t * 0.5);
  float r = u_radius + u_deform * blobField(p);
  return length(p) - r;
}

vec3 calcNorm(vec3 p){
  vec2 e = vec2(0.0015, 0.0);
  return normalize(vec3(
    mapBlob(p + e.xyy) - mapBlob(p - e.xyy),
    mapBlob(p + e.yxy) - mapBlob(p - e.yxy),
    mapBlob(p + e.yyx) - mapBlob(p - e.yyx)
  ));
}

float hash13(vec3 p3){
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise3(vec3 p){
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash13(i + vec3(0,0,0)), hash13(i + vec3(1,0,0)), f.x),
                 mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x),
                 mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y), f.z);
}

float fbm3(vec3 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++){
    v += a * vnoise3(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

float liquid(vec3 p){
  float t = u_time * u_liqSpeed;
  p *= u_liqScale;
  p.xy *= rot(t * 0.15);
  p.yz *= rot(t * 0.10);
  vec3 w = vec3(fbm3(p + t * 0.2), fbm3(p + vec3(4.3, 1.2, -t * 0.15)), fbm3(p.zxy + vec3(7.7, 2.3, t * 0.10)));
  return fbm3(p + 1.8 * w);
}

void main(){
  vec2 p = (v_uv * 2.0 - 1.0) * vec2(u_res.x / u_res.y, 1.0);
  vec3 ro = vec3(0.0, 0.0, 3.0);
  vec3 rd = normalize(vec3(p, -1.8));

  float t = 0.0;
  bool hit = false;
  vec3 pos = ro;
  float minD = 1e3;

  for (int i = 0; i < 48; i++){
    pos = ro + rd * t;
    float d = mapBlob(pos);
    minD = min(minD, d);
    if (d < 0.002){ hit = true; break; }
    t += d * 0.55;
    if (t > 5.0) break;
  }

  vec3 E = vec3(0.0);

  if (hit){
    vec3 n = calcNorm(pos);
    vec3 v = -rd;
    float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);

    vec3 rp = pos + rd * 0.05;
    float trans = 1.0;
    vec3 inner = vec3(0.0);
    for (int k = 0; k < 4; k++){
      float raw = liquid(rp);
      float dens = smoothstep(0.30, 0.70, raw);
      float fil = pow(1.0 - abs(2.0 * raw - 1.0), 4.0);
      vec3 c = mix(u_colB, u_colA, 0.5 + 0.5 * sin(raw * 6.0 + u_time * 0.35 + rp.y * 2.5));
      vec3 emit = c * dens * 0.55 + c * fil * u_filament;
      inner += trans * emit * 0.25;
      trans *= 0.80;
      rp += rd * 0.20;
      if (length(rp) > 1.0) break;
    }

    E += inner * (1.0 - fres * 0.55) * u_liqBright;
    vec3 rim = mix(u_colB, u_colA, 0.5 + 0.5 * (n.x * 0.7 + n.y * 0.45));
    E += rim * fres * 1.35;

    vec3 l1 = normalize(vec3(0.6, 0.85, 0.6));
    E += vec3(1.0) * pow(max(dot(n, normalize(l1 + v)), 0.0), u_shininess) * 1.3 * u_specular;
  } else {
    float g = exp(-minD * 4.5);
    float ang = atan(rd.y, rd.x);
    vec3 gc = mix(u_glowA, u_glowB, 0.5 + 0.5 * sin(ang * 3.0 + u_time * 0.5));
    E += (gc * g * 1.5) * u_glowStrength;
  }

  float brightness = max(E.r, max(E.g, E.b));
  float alpha = smoothstep(0.005, 0.15, brightness);
  fragColor = vec4(E, alpha);
}`;

function hex3(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

// 3 Modified Orbs with distinct motion trajectories & styles
const ORBS = [
  {
    // 1. Nebula — Royal Blue & Vivid Violet (Pastel Sky & Lavender in light mode)
    radius: 0.32, deform: 0.38, freq: 2.1, morphSpeed: 1.30, rotSpeed: 0.12,
    specular: 1.2, shininess: 150, glowStrength: 0.95,
    colA: '#3B82F6', colB: '#8B5CF6', glowA: '#60A5FA', glowB: '#A78BFA',
    lightColA: '#93C5FD', lightColB: '#C4B5FD', lightGlowA: '#BFDBFE', lightGlowB: '#DDD6FE',
    liqSpeed: 0.65, liqScale: 2.3, liqBright: 1.15, filament: 1.6, core: 0.35,
    sizeRatio: 0.75,
    // Smooth moving trajectory
    pos: (t, w, h) => {
      const x = w * (0.28 + 0.22 * Math.sin(t * 0.35) + 0.08 * Math.cos(t * 0.18));
      const y = h * (0.35 + 0.25 * Math.cos(t * 0.42) + 0.07 * Math.sin(t * 0.22));
      return [x, y];
    }
  },
  {
    // 2. Plasma Pulse — Neon Magenta & Deep Purple (Soft Rose & Lilac in light mode)
    radius: 0.35, deform: 0.44, freq: 2.4, morphSpeed: 1.60, rotSpeed: 0.16,
    specular: 1.4, shininess: 130, glowStrength: 1.10,
    colA: '#EC4899', colB: '#7C3AED', glowA: '#F472B6', glowB: '#C084FC',
    lightColA: '#F9A8D4', lightColB: '#C084FC', lightGlowA: '#FBCFE8', lightGlowB: '#E9D5FF',
    liqSpeed: 0.95, liqScale: 2.8, liqBright: 1.30, filament: 2.2, core: 0.40,
    sizeRatio: 0.85,
    pos: (t, w, h) => {
      const x = w * (0.72 + 0.18 * Math.cos(t * 0.30 + 1.2) - 0.06 * Math.sin(t * 0.25));
      const y = h * (0.62 + 0.24 * Math.sin(t * 0.38 + 0.8) + 0.05 * Math.cos(t * 0.15));
      return [x, y];
    }
  },
  {
    // 3. Solar Cyan — Bright Teal & Radiant Amber Cyan (Soft Ice Mint & Teal in light mode)
    radius: 0.30, deform: 0.26, freq: 1.9, morphSpeed: 1.15, rotSpeed: 0.09,
    specular: 1.6, shininess: 210, glowStrength: 0.85,
    colA: '#06B6D4', colB: '#10B981', glowA: '#22D3EE', glowB: '#34D399',
    lightColA: '#67E8F9', lightColB: '#6EE7B7', lightGlowA: '#A5F3FC', lightGlowB: '#A7F3D0',
    liqSpeed: 0.45, liqScale: 2.1, liqBright: 1.05, filament: 1.3, core: 0.35,
    sizeRatio: 0.70,
    pos: (t, w, h) => {
      const x = w * (0.50 + 0.32 * Math.sin(t * 0.26 + 2.5) + 0.06 * Math.cos(t * 0.40));
      const y = h * (0.28 + 0.20 * Math.cos(t * 0.32 + 1.9) - 0.08 * Math.sin(t * 0.19));
      return [x, y];
    }
  }
];

function buildGL(gl) {
  const mk = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const u = n => gl.getUniformLocation(p, n);
  return {
    time: u('u_time'), res: u('u_res'), radius: u('u_radius'), deform: u('u_deform'),
    freq: u('u_freq'), morphSpeed: u('u_morphSpeed'), rotSpeed: u('u_rotSpeed'),
    specular: u('u_specular'), shininess: u('u_shininess'), glowStr: u('u_glowStrength'),
    colA: u('u_colA'), colB: u('u_colB'), glowA: u('u_glowA'), glowB: u('u_glowB'),
    liqSpeed: u('u_liqSpeed'), liqScale: u('u_liqScale'), liqBright: u('u_liqBright'),
    filament: u('u_filament'), core: u('u_core')
  };
}

function paintOrb(gl, U, x, y, w, h, cfg, t, dark) {
  gl.viewport(x, y, w, h);
  gl.scissor(x, y, w, h);
  gl.uniform1f(U.time, t);
  gl.uniform2f(U.res, w, h);
  gl.uniform1f(U.radius, cfg.radius);
  gl.uniform1f(U.deform, cfg.deform);
  gl.uniform1f(U.freq, cfg.freq);
  gl.uniform1f(U.morphSpeed, cfg.morphSpeed);
  gl.uniform1f(U.rotSpeed, cfg.rotSpeed);
  gl.uniform1f(U.specular, dark ? cfg.specular : cfg.specular * 0.35);
  gl.uniform1f(U.shininess, cfg.shininess);
  gl.uniform1f(U.glowStr, dark ? cfg.glowStrength : cfg.glowStrength * 0.35);
  gl.uniform3fv(U.colA, hex3(dark ? cfg.colA : cfg.lightColA || cfg.colA));
  gl.uniform3fv(U.colB, hex3(dark ? cfg.colB : cfg.lightColB || cfg.colB));
  gl.uniform3fv(U.glowA, hex3(dark ? cfg.glowA : cfg.lightGlowA || cfg.glowA));
  gl.uniform3fv(U.glowB, hex3(dark ? cfg.glowB : cfg.lightGlowB || cfg.glowB));
  gl.uniform1f(U.liqSpeed, cfg.liqSpeed);
  gl.uniform1f(U.liqScale, cfg.liqScale);
  gl.uniform1f(U.liqBright, dark ? cfg.liqBright : cfg.liqBright * 0.48);
  gl.uniform1f(U.filament, dark ? cfg.filament : cfg.filament * 0.40);
  gl.uniform1f(U.core, dark ? cfg.core : cfg.core * 0.25);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

const OrbBackground = () => {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;

    const gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true });
    if (!gl) { console.warn('WebGL2 not available'); return; }

    let U;
    try { U = buildGL(gl); } catch (e) { console.error(e); return; }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.SCISSOR_TEST);

    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !raf) {
          raf = requestAnimationFrame(draw);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(cv);

    const fit = () => {
      const el = cv.parentElement || document.body;
      const r = el.getBoundingClientRect();
      const dpr = 1.0;
      const w = Math.max(Math.floor(r.width * dpr), 2);
      const h = Math.max(Math.floor(r.height * dpr), 2);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
    };
    fit();
    window.addEventListener('resize', fit, { passive: true });

    let raf;
    const isDarkMode = () => document.documentElement.classList.contains('dark');

    const draw = (now) => {
      if (!isVisible) {
        raf = null;
        return;
      }

      const cw = cv.width, ch = cv.height;
      if (cw < 2 || ch < 2) { raf = requestAnimationFrame(draw); return; }

      const t = now * 0.001;
      const dark = isDarkMode();

      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0.0, 0.0, 0.0, 0.0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);

      const baseDimension = Math.min(cw, ch);

      ORBS.forEach((cfg) => {
        const side = Math.floor(baseDimension * cfg.sizeRatio);
        const [cx, cy] = cfg.pos(t, cw, ch);
        const x = Math.floor(cx - side / 2);
        const y = Math.floor(ch - cy - side / 2);

        paintOrb(gl, U, x, y, side, side, cfg, t, dark);
      });

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        pointerEvents: 'none',
        zIndex: 0
      }}
    />
  );
};

export default OrbBackground;
