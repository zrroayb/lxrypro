/** Shaders of the bay (bay.ts). Light on houses and land is baked (scripts/dunya); plants, sky and water are lit here with the same sun. */
const COMMON = `#version 300 es
precision highp float; precision highp sampler2DArray;
const vec3 SUN = vec3(-0.8042, 0.1910, 0.5629);
const vec3 SUNC = vec3(1.0, 0.52, 0.24);
uniform vec3 eye;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
vec3 sky(vec3 d) {
  float h = max(d.y, 0.0), s = max(dot(d, SUN), 0.0);
  vec3 low = mix(vec3(0.92, 0.50, 0.25), vec3(1.6, 0.72, 0.26), s * s);
  vec3 c = mix(low, vec3(0.035, 0.125, 0.225), 1.0 - exp(-h * 5.5));
  c += SUNC * (0.35 * pow(s, 8.0) + 0.9 * pow(s, 90.0));
  float cl = noise(vec2(d.x, d.z) / (h + 0.12) * vec2(0.9, 2.6) + 3.0) * 0.65 + noise(vec2(d.x, d.z) / (h + 0.12) * vec2(2.3, 6.5)) * 0.35;
  c += vec3(0.62, 0.27, 0.09) * smoothstep(0.52, 0.9, cl) * smoothstep(0.02, 0.2, h) * (1.0 - smoothstep(0.35, 0.8, h));
  return c;
}
vec3 haze(vec3 c, vec3 p) {
  vec3 v = p - eye; float d = length(v);
  return mix(c, sky(normalize(vec3(v.x, 0.02, v.z))) * 0.62, 1.0 - exp(-max(d - 60.0, 0.0) * 0.0015));
}
vec3 film(vec3 c) { // ACES fit, a little lifted in the shadows
  c *= 1.16; c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 0.95); c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.62) + 0.16);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}
`;

export const SOLID_VS = `${COMMON}
layout(location=0) in vec3 aP; layout(location=1) in vec2 aN; layout(location=2) in vec2 aT; layout(location=3) in vec4 aC;
uniform mat4 vp; uniform vec4 at; uniform float scale, lift; // at: turn, x, y, z
out vec3 P, L, N; out vec2 T; out vec4 C; flat out int K;
void main() {
  vec2 o = aN / 127.0; vec3 n = vec3(o, 1.0 - abs(o.x) - abs(o.y)); if (n.z < 0.0) n.xy = (1.0 - abs(n.yx)) * vec2(n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0);
  L = aP * scale; vec3 p = L; p.y += lift; float c = cos(at.x), s = sin(at.x);
  P = vec3(at.y + p.x * c - p.z * s, at.z + p.y, at.w + p.x * s + p.z * c); N = normalize(n); T = aT / 65535.0; C = aC / 255.0; K = int(aC.w + 0.5);
  gl_Position = vp * vec4(P, 1.0);
}`;

export const SOLID_FS = `${COMMON}
in vec3 P, L, N; in vec2 T; in vec4 C; flat in int K; out vec4 o;
uniform sampler2DArray tex; uniform sampler2D light; uniform float mirror, dim;
vec3 pic(float l, vec2 u) { return texture(tex, vec3(u, l)).rgb; }
void main() {
  if (mirror > 0.5 && P.y < 0.0) discard;
  int k = K & 15, g = K >> 4; vec3 n = abs(normalize(N)), tint = pow(C.rgb, vec3(2.2)), a;
  vec2 u = n.y > 0.6 ? L.xz : n.x > n.z ? L.zy : L.xy;
  if (k == 9) { // leaves
    float d = max(dot(normalize(N), vec3(0.2, 0.5, 0.8)), 0.0);
    o = vec4(film(haze(tint * (SUNC * 1.5 * d + vec3(0.17, 0.2, 0.26)), P)), 1); return;
  }
  vec3 b = texture(light, T).rgb; b = pow(b, vec3(2.6)) * 6.0;
  if (k == 0) a = pic(0.0, u / 1.9);
  else if (k == 1) a = pic(1.0, u / vec2(7.6)) * 1.12;
  else if (k == 2) {
    a = pic(2.0, u / 2.4);
    if (n.y > 0.6) { float r = floor(u.y / 0.8); vec2 q = vec2(u.x + mod(r, 2.0) * 0.8, u.y) / vec2(1.6, 0.8), f = abs(fract(q) - 0.5) * vec2(1.6, 0.8), w = max(fwidth(u), vec2(0.004)); float j = max(smoothstep(0.8 - 0.008 - w.x, 0.8, f.x), smoothstep(0.4 - 0.008 - w.y, 0.4, f.y)); a *= (0.88 + 0.2 * hash(floor(q))) * (1.0 - 0.6 * j * clamp(0.03 / max(w.x, w.y), 0.25, 1.0)); }
  }
  else if (k == 3) { vec3 l = L; vec2 q = g == 0 ? vec2(l.x, l.y + l.z) : g == 1 ? vec2(l.y, l.x + l.z) : vec2(l.z, l.x + l.y); a = pic(3.0, q / 1.5) * tint * 1.25; }
  else if (k == 4) a = pic(4.0, u.yx / 2.4);
  else if (k == 5) a = vec3(0.55, 0.48, 0.39);
  else if (k == 6) a = pic(6.0, u / 1.8);
  else if (k == 7) a = vec3(0.05, 0.045, 0.04);
  else if (k == 11) { // land
    vec3 dry = pic(5.0, P.xz / 9.0), near = pic(5.0, P.xz / 2.3 + 0.37), soil = pic(6.0, P.xz / 5.0);
    dry = mix(vec3(dot(dry, vec3(0.33))), dry, 0.8) * vec3(0.92, 1.04, 0.92); a = mix(dry * (0.5 + near * 1.8), soil * vec3(0.76, 0.82, 0.74), smoothstep(0.45, 0.62, C.r + (near.g - 0.2) * 0.4));
    float steep = smoothstep(0.82, 0.6, normalize(N).y); a = mix(a, pic(1.0, vec2(P.x + P.z, P.y) / 9.0) * vec3(0.95, 0.86, 0.75), steep);
    float shore = smoothstep(1.7, 0.6, P.y + near.r * 1.2); a = mix(a, pic(6.0, P.xz / 3.1) * vec3(1.5, 1.45, 1.35), shore * 0.8);
    a *= mix(1.0, 0.45, smoothstep(0.35, 0.05, P.y)); // wet edge
    if (P.y < 0.0) { b += vec3(0.05, 0.12, 0.13); a *= exp(P.y * vec3(2.6, 0.9, 0.75)); }
  }
  else if (k == 12) { o = vec4(film(haze(vec3(0.46, 0.38, 0.30), P)), 1); return; } // the cut through a wall
  else a = tint;
  if (k == 8 && tint.r > 0.98 && tint.b < 0.6) b = vec3(2.6, 1.5, 0.55); // lampshade
  if (k == 5 || k == 2 || k == 4) { // a breath of sky on polished floors
    vec3 v = normalize(P - eye); float f = pow(1.0 - max(dot(-v, normalize(vec3(0, 1, 0))), 0.0), 4.0); if (n.y > 0.6) a += f * 0.14;
  }
  o = vec4(film(haze(a * b * dim, P)), 1);
  if (k == 11) o.rgb = mix(o.rgb, vec3(0.02, 0.07, 0.08), smoothstep(-0.9, -2.6, P.y)); // the sea floor fades into the deep
}`;

export const GLASS_FS = `${COMMON}
in vec3 P, L, N; in vec2 T; in vec4 C; flat in int K; out vec4 o; uniform vec4 at; uniform float mirror;
void main() {
  if (mirror > 0.5 && P.y < 0.0) discard;
  float c = cos(at.x), s = sin(at.x); vec3 n = normalize(vec3(N.x * c - N.z * s, N.y, N.x * s + N.z * c)), v = normalize(P - eye); if (dot(n, v) > 0.0) n = -n;
  float f = 0.05 + 0.95 * pow(1.0 - max(dot(-v, n), 0.0), 4.0); vec3 r = reflect(v, n);
  o = vec4(film(sky(vec3(r.x, abs(r.y), r.z)) * 1.1), clamp(f * 1.3, 0.06, 0.8));
}`;

export const PLANT_VS = `${COMMON}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; // colour, depth inside the crown
layout(location=3) in vec4 iP; layout(location=4) in vec3 iR; // place + height, turn, tone, kind
uniform mat4 vp; uniform sampler2D light; uniform float time; out vec3 col, P;
void main() {
  float c = cos(iR.x), s = sin(iR.x); vec3 p = aP * iP.w, n = vec3(aN.x * c - aN.z * s, aN.y, aN.x * s + aN.z * c);
  p = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c); P = iP.xyz + p;
  P.xz += sin(time * 0.9 + iP.x * 0.4 + aP.y * 3.0 + aP.x * 5.0) * 0.012 * aP.y * iP.w;
  float r = length(iP.xz), t = degrees(atan(iP.x, -iP.z)); vec3 b = pow(textureLod(light, vec2((t / 150.0 + 1.0) * 0.5, (r - 50.0) / 200.0), 2.0).rgb, vec3(2.6)) * 6.0;
  float lit = mix(0.35, 1.0, smoothstep(0.15, 0.9, b.r)), d = clamp(dot(n, SUN) * 0.75 + 0.25, 0.0, 1.0);
  col = pow(aC.rgb, vec3(2.2)) * (0.8 + iR.y * 0.45) * (SUNC * 2.5 * d * lit * aC.a + vec3(0.20, 0.25, 0.32) * (0.35 + 0.65 * aC.a) * (0.7 + 0.3 * n.y));
  gl_Position = vp * vec4(P, 1.0);
}`;
export const PLANT_FS = `${COMMON}
in vec3 col, P; out vec4 o; uniform float mirror;
void main() { if (mirror > 0.5 && P.y < 0.0) discard; o = vec4(film(haze(col, P)), 1); }`;

export const SKY_VS = `#version 300 es
out vec2 q; void main() { q = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0); gl_Position = vec4(q, 0.9999, 1); }`;
export const SKY_FS = `${COMMON}
in vec2 q; out vec4 o; uniform mat4 inv;
void main() {
  vec4 a = inv * vec4(q, 1, 1); vec3 d = normalize(a.xyz / a.w - eye), c = sky(d);
  float t = atan(d.x, -d.z), land = smoothstep(2.75, 2.2, abs(t)); // far ridges, layer by layer paler
  for (int i = 0; i < 3; i++) { float f = float(i), h = (0.135 - f * 0.035) * (0.35 + noise(vec2(t * (2.2 + f * 1.4) + f * 9.0, f)) * 0.75 + noise(vec2(t * 11.0 + f * 3.0, f)) * 0.12) * mix(0.32, 1.0, land);
    c = mix(c, mix(sky(normalize(vec3(d.x, 0.03, d.z))), vec3(0.13, 0.125, 0.13), 0.30 + f * 0.17), smoothstep(h + 0.0012, h - 0.0012, d.y)); if (i == 0) continue; }
  o = vec4(mix(film(c), vec3(0.02, 0.07, 0.08), smoothstep(0.0, -0.01, d.y)), 1); // under the horizon only the deep shows through the water
}`;

export const WATER_VS = `${COMMON}
layout(location=0) in vec4 aP; uniform mat4 vp; out vec4 P; // w: pool
void main() { P = aP; gl_Position = vp * vec4(aP.xyz, 1.0); }`;
export const WATER_FS = `${COMMON}
in vec4 P; out vec4 o; uniform sampler2D refl; uniform vec2 view; uniform float time, hasRefl;
vec3 wave(vec2 p, float d) {
  vec2 e = vec2(0.08, 0); float a = 0.0, bx = 0.0, bz = 0.0;
  for (int i = 0; i < 4; i++) { float f = pow(1.9, float(i)) * 0.32, w = 0.55 / f * exp(-d * f * 0.012); vec2 q = p * f * vec2(0.75, 1.25) + vec2(time * 0.16, time * 0.11) * (1.0 + float(i) * 0.6) * (i % 2 == 0 ? 1.0 : -1.0); a = noise(q); bx += (noise(q + e.xy) - a) * w; bz += (noise(q + e.yx) - a) * w; }
  return normalize(vec3(-bx * 0.55, 1.0, -bz * 0.55));
}
void main() {
  vec3 v = P.xyz - eye; float d = length(v); v /= d; bool pool = P.w > 0.5;
  vec3 n = pool ? normalize(mix(vec3(0, 1, 0), wave(P.xz * 3.0, d * 3.0), 0.35)) : wave(P.xz, d);
  float f = 0.03 + 0.97 * pow(1.0 - max(dot(-v, n), 0.0), 5.0); vec3 r = reflect(v, n); r.y = abs(r.y); vec3 s = film(sky(r));
  if (!pool && hasRefl > 0.5) { vec2 u = gl_FragCoord.xy / view + n.xz * vec2(0.10, 0.22) * clamp(18.0 / d + 0.25, 0.25, 1.0); s = texture(refl, clamp(vec2(u.x, u.y), 0.002, 0.998)).rgb; }
  vec3 h = normalize(SUN - v); float g = pow(max(dot(n, h), 0.0), 700.0);
  if (pool) {
    vec2 q = P.xz * 1.15 + n.xz * 0.6 + time * 0.03; float c = pow(1.0 - abs(noise(q) - noise(q.yx + 4.7)), 7.0);
    vec3 deep = vec3(0.022, 0.155, 0.165) + vec3(0.05, 0.15, 0.135) * c; o = vec4(mix(film(deep), s, min(f * 1.1, 0.85)) + g * 0.4, 1); return;
  }
  float far = 1.0 - exp(-max(d - 60.0, 0.0) * 0.0016);
  vec3 deep = film(vec3(0.012, 0.055, 0.066)); vec3 c = mix(deep, s, clamp(f * 1.15 + 0.06, 0.0, 1.0)) + SUNC * g * 1.6;
  o = vec4(mix(c, film(sky(normalize(vec3(v.x, 0.02, v.z))) * 0.62), far * 0.8), mix(0.80, 1.0, smoothstep(0.02, 0.4, f)));
}`;

export const LINE_VS = `${COMMON}
layout(location=0) in vec4 aP; uniform mat4 vp; uniform float grow; out float a; // w: order in which the lines are drawn
void main() { a = aP.w < -0.5 ? grow * 0.13 : clamp((grow * 1.25 - aP.w) * 12.0, 0.0, 1.0); gl_Position = vp * vec4(aP.xyz, 1.0); }`;
export const LINE_FS = `#version 300 es
precision mediump float; in float a; out vec4 o; void main() { o = vec4(1.0, 0.94, 0.86, a); }`;

export const GLOW_VS = `${COMMON}
layout(location=0) in vec3 aP; uniform mat4 vp; uniform float tall; out float a;
void main() { gl_Position = vp * vec4(aP, 1.0); float d = gl_Position.w; gl_PointSize = clamp(1.5 * tall / d, 2.0, 220.0); a = clamp(26.0 / d, 0.25, 1.0); }`;
export const GLOW_FS = `#version 300 es
precision mediump float; in float a; out vec4 o; void main() { float r = length(gl_PointCoord - 0.5) * 2.0, g = max(0.0, 1.0 - r); o = vec4(vec3(1.0, 0.62, 0.26) * (g * g * 0.42 + pow(g, 9.0) * 0.8) * a, 1.0); }`;
