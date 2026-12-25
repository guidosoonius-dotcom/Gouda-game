/**
 * GLSL for what a window shows. The glass itself is one flat box per window (`parts.ts` gives it
 * coordinates); everything behind it is drawn here:
 * - at night blackout paper, with a chink of light along an edge where someone was careless;
 * - by day and in the burning street a photographed room or shop, with the depth of a real one, behind
 *   curtains, and paper tape crossed over some panes against the blast;
 * - near a fire: the room is ablaze (the flames of `flames.webp`);
 * - a broken window: shards left in the frame, and a hole.
 */

/** The loop of flames: 64 pictures in 8 rows of 8, one after the other, 24 a second. */
export const FLAMES = /* glsl */ `
uniform sampler2D uFlames;
float flameCell(vec2 p, float i) {
  i = mod(i, 64.0);
  return texture(uFlames, vec2(mod(i, 8.0) + clamp(p.x, 0.01, 0.99), 7.0 - floor(i / 8.0) + clamp(p.y, 0.005, 0.99)) / 8.0).r;
}
float flameAt(vec2 p, float t) {
  float f = t * 24.0, i = floor(f);
  return mix(flameCell(p, i), flameCell(p, i + 1.0), f - i);
}
/** The colour of fire by its heat: dark red, orange, and a yellow that is nearly white. */
vec3 fireColor(float heat) {
  vec3 c = mix(vec3(0.0), vec3(0.62, 0.075, 0.004), smoothstep(0.0, 0.3, heat));
  c = mix(c, vec3(1.35, 0.36, 0.035), smoothstep(0.22, 0.55, heat));
  return mix(c, vec3(2.3, 1.25, 0.42), smoothstep(0.5, 0.95, heat));
}`;

export const PANE_PARS = /* glsl */ `
#ifdef ROOMS
uniform sampler2D uRooms;
uniform vec3 uRoomLight;
${FLAMES}
#endif
vec3 gRoom;
float gGlass;
/** How far inside the pane, in metres; negative beyond its edge. */
float inside(vec2 g, vec2 h) { vec2 e = h - abs(g); return min(e.x, e.y); }
/** What is left of a broken pane: jagged teeth around the frame. */
float shards(vec2 g, vec2 h, float seed) {
  float a = atan(g.y / h.y, g.x / h.x) * 2.2 + seed * 31.0;
  float i = floor(a), f = a - i;
  vec4 r = pick(vec2(i, 41.0)), q = pick(vec2(i + 1.0, 41.0));
  float tooth = mix(r.x * f, q.x * (1.0 - f), step(0.5, f)) * 1.5;
  return step(inside(g, h), (0.02 + tooth * tooth * 0.75) * min(h.x, h.y));
}`;

/** Sets the colour, roughness and light of kind 5 (a pane) and 15 (a broken one). */
export const PANE = /* glsl */ `
if (k == 5.0 || k == 15.0) {
  vec2 h = onPart ? vPart.zw : vec2(0.5, 0.8);
  vec2 g = onPart ? vPart.xy : (fract(uv) - 0.5) * 2.0 * h;
  float s = sd / 255.0;
  vec4 r = pick(vec2(sd, 77.0));
  float wide = step(0.85, h.x);
  bool broken = k == 15.0 || (uFireNear > 0.35 && r.w < 0.75);
  float glass = broken ? shards(g, h, s) : 1.0;
  // curtains and paper hang in folds
  float fold = 0.5 + 0.5 * sin(g.x * (26.0 + 14.0 * r.x) + 4.0 * vnoise(vec2(g.x * 4.0, s * 90.0)) + 0.6 * vnoise(vec2(g.y * 2.0, s * 50.0)));
  vec3 base = mix(vec3(0.012, 0.014, 0.018), vec3(0.03, 0.022, 0.016), r.y) * (0.45 + 0.75 * fold);
  vec3 room = vec3(0.0);
#ifdef ROOMS
  {
    // look through the pane into a box behind it and see where the line of sight ends
    vec3 look = normalize(vWPos - cameraPosition);
    vec3 up = cross(n, t);
    vec2 slant = vec2(dot(look, t), dot(look, up)) / max(-dot(look, n), 0.1);
    float big = max(h.x, h.y) * 1.25;
    vec2 m = 1.0 - h / big;
    vec2 kk = slant * (wide > 0.5 ? 2.0 : 2.8) / big;
    vec2 q = 0.5 + 0.5 * (g / big + m * kk / (m + abs(kk)));
    vec2 cellAt = vec2(floor(r.x * 4.0), wide > 0.5 ? 0.0 : 1.0);
    vec2 px = vec2(dFdx(g.x) + dFdy(g.x), dFdx(g.y) + dFdy(g.y)) * 0.5 / big / vec2(4.0, 2.0);
    vec3 pic = textureGrad(uRooms, (cellAt + clamp(q, 0.012, 0.988)) / vec2(4.0, 2.0), vec2(px.x, 0.0), vec2(0.0, px.y)).rgb;
    room = pic * uRoomLight * (wide > 0.5 ? 1.0 : 1.7);
    // curtains at the sides, or a net one over the lower half; some rooms have the paper still up
    float side = smoothstep(h.x * 0.42, h.x * 0.5, abs(g.x) + 0.02 * fold);
    vec3 cloth = mix(vec3(0.5, 0.44, 0.34), vec3(0.34, 0.2, 0.15), step(0.5, r.z)) * (0.35 + 0.65 * fold) * uRoomLight * 0.8;
    if (wide < 0.5) {
      room = mix(room, cloth, side * step(0.35, r.y));
      room = mix(room, vec3(0.72, 0.7, 0.62) * (0.55 + 0.45 * fold) * uRoomLight, 0.72 * step(g.y, 0.0) * step(0.62, r.z) * (1.0 - side));
      room = mix(room, base * uRoomLight * 6.0, step(0.84, r.w));
    }
    if (uFireNear > 0.35 && r.z < 0.8) {
      // the room is on fire: a glow that fills it from below, and flames standing in the opening
      vec2 p = vec2(0.5 + (g.x / h.x) * 0.3 + slant.x * 0.1, (g.y / h.y * 0.5 + 0.5) * 0.62 + 0.02);
      if (r.x > 0.5) p.x = 1.0 - p.x;
      float heat = flameAt(p, uTimeW + s * 9.0);
      float deep = flameAt(vec2(1.0 - p.x, p.y * 0.8), uTimeW * 0.8 + s * 23.0 + 1.0);
      float low = exp(-(g.y / h.y * 0.5 + 0.5) * 1.6);
      room = room * 0.4 + vec3(0.95, 0.24, 0.035) * low * (0.75 + 0.25 * deep) + fireColor(max(heat * 1.15, deep * 0.7)) * 0.85;
    }
    base = vec3(0.0);
  }
#endif
  // paper tape pasted crosswise over the small panes, against flying glass
  vec2 small = fract((g / h * 0.5 + 0.5) * vec2(2.0, wide > 0.5 ? 1.0 : 3.0)) - 0.5;
  vec2 smallSize = h * vec2(1.0, wide > 0.5 ? 2.0 : 0.6667);
  float cross_ = min(abs(small.x - small.y), abs(small.x + small.y)) * smallSize.x * smallSize.y / length(smallSize);
  float tape = step(0.68, fract(r.x * 7.3 + r.y)) * (1.0 - smoothstep(0.011, 0.017, cross_)) * glass;
  base = mix(base, vec3(0.34, 0.3, 0.23) * (0.8 + 0.3 * grain), tape);
  room *= 1.0 - tape;
  float lit = step(1.0 - 0.15 * uWindowGlow, s) * step(abs(n.y), 0.3);
  if (lit > 0.0) {
    // the blackout holds: a lamp is no more than a breath of warmth through the paper, and a bright chink
    // where it does not reach the frame
    float gap = r.y > 0.5 ? h.x - g.x : h.x + g.x;
    float ragged = 0.012 + 0.03 * vnoise(vec2(g.y * 3.0, s * 60.0));
    float chink = smoothstep(ragged, ragged * 0.4, gap) + 0.8 * smoothstep(0.03, 0.01, h.y - g.y) * step(0.4, r.z);
    float bulb = exp(-dot(g - vec2(h.x * (r.z - 0.5), h.y * 0.25), g - vec2(h.x * (r.z - 0.5), h.y * 0.25)) * 2.2);
    room += (vec3(1.0, 0.56, 0.2) * (0.008 + 0.045 * bulb) * (0.35 + 0.65 * fold) + vec3(1.0, 0.72, 0.38) * chink * 2.4) * uWindowGlow * (1.0 - tape * 0.8);
  }
  diffuseColor.rgb = base;
  dRough = mix(1.0, 0.07 + 0.55 * tape, glass);
  gRoom = room;
  gGlass = glass;
  // every small pane is set a little crooked, and old glass is wavy: each mirrors another bit of sky
  vec4 crook = pick(floor((g / h * 0.5 + 0.5) * vec2(2.0, 3.0)) + floor(s * 200.0));
  gSlope = ((crook.xy - 0.5) * 0.09 + (vnoise4(g * 6.0 + s * 40.0).xy - 0.5) * 0.05) * glass;
  gUv = g;
}`;
