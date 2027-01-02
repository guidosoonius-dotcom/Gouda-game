/**
 * GLSL for what the courier runs over: pantiles, ridge tiles and lead. A picture with a bent normal stays a flat
 * sheet; what makes a roof deep is that one tile hides and shades the next. With relief on, the line of sight is
 * followed down into the heights of the picture (`look`), and from there the line to the moon (`shade`). Both only
 * close by: further off a tile is a few pixels wide and the averages in the picture do the work.
 */
import { TUNING } from "@/game/tuning";
import { LAYERS } from "./library";

const TILES = LAYERS.indexOf("tiles");
const f = (v: number) => v.toFixed(4);
const { near, far, deepest, view, light } = TUNING.gfx.tiles;

export const TILE_PARS = /* glsl */ `
uniform vec3 uKey;                     // toward the moon or the sun, in the world
float dKey;                            // how much of that light gets past what stands beside it
float dAo;                             // and how much of the light from all around
const float RISE = ${f(TUNING.gfx.library[TILES].rise)};
#ifdef HIFI
float tileH(vec2 at, float lod) { return textureLod(uRelief, vec3(spot(${TILES}, at / uSize[${TILES}], vec2(0.0)), ${f(TILES)}), lod).b; }
/** Where the line of sight meets the tiles; \`to\`: toward the eye, along the roof, up it and away from it. */
vec2 look(vec2 at, vec3 to, float lod, float much) {
  vec2 way = -to.xy / max(to.z, ${f(deepest)}) * RISE * much;
  float was = 1.0, hWas = 1.0;
  for (int i = 1; i <= ${view}; i++) {
    float line = 1.0 - float(i) / ${f(view)};
    float h = tileH(at + way * (0.5 - line), lod);
    if (h >= line) {
      // between this step and the one before
      float a = hWas - was, b = h - line;
      return at + way * (0.5 - mix(line, was, clamp(b / max(b - a, 0.001), 0.0, 1.0)));
    }
    was = line; hWas = h;
  }
  return at + way * 0.5;
}
/** How much of the key light reaches this place, \`h\` up between the hollows (0) and the tops (1). */
float shade(vec2 at, vec3 to, float h, float lod) {
  vec2 way = to.xy / max(to.z, 0.12) * RISE * (1.0 - h);
  float over = 0.0;
  for (int i = 1; i <= ${light}; i++) {
    float k = (float(i) - 0.5) / ${f(light)};
    over = max(over, tileH(at + way * k, lod) - mix(h, 1.0, k));
  }
  return 1.0 - smoothstep(0.02, 0.16, over);
}
#endif`;

/** Before the picture is read: \`at\` moves to what you see between the tiles. */
export const TILE_LOOK = /* glsl */ `
  vec3 up = cross(n, t);
  float close = 0.0, lod = 0.0;
  vec3 toKey = vec3(dot(uKey, t), dot(uKey, up), dot(uKey, n));
  #ifdef HIFI
  {
    vec2 gx = dFdx(uv), gy = dFdy(uv);
    lod = max(0.0, 0.5 * log2(max(dot(gx, gx), dot(gy, gy))) + ${f(Math.log2(512 / TUNING.gfx.library[TILES].size[0]))});
    if (k == 2.0) {
      vec3 eye = cameraPosition - vWPos;
      close = 1.0 - smoothstep(${f(near)}, ${f(far)}, length(eye));
      if (close > 0.0) {
        eye = normalize(eye);
        at = look(at, vec3(dot(eye, t), dot(eye, up), dot(eye, n)), lod, close);
      }
    }
  }
  #endif`;

/** After it: every tile its own colour and its own way of lying, moss and grime between them, and the shade. */
export const TILE_SHADE = /* glsl */ `
  if (k == 2.0) {
    vec2 q = at / uSize[${TILES}];
    vec2 id = vec2(floor(q.x * 6.0), floor(q.y * 5.0 + 0.054 * cos(6.2832 * (q.x * 6.0 - 0.33)) - 0.01));
    vec4 r = pick(id + 31.0), r2 = pick(id.yx + 77.0);
    float whole = 1.0 - smoothstep(20.0, 46.0, dist);
    // fired a little lighter or darker; here and there a new one, or one that is nearly black with soot
    float own = mix(0.74, 1.2, r.x) + 0.35 * step(0.965, r.w) - 0.34 * step(r.w, 0.06);
    detail *= mix(vec3(1.0), own * mix(vec3(0.94, 1.0, 1.1), vec3(1.1, 1.0, 0.86), r.y), whole);
    gSlope += (r2.xy - 0.5) * vec2(0.16, 0.2) * whole;
    // moss gathers under the edges of the tiles and in the hollows; lichen in round spots
    float moss = smoothstep(0.5, 0.75, 0.6 * broad.z + 0.25 * mid.y + 0.3 * low);
    detail *= mix(vec3(1.0), vec3(0.62, 0.86, 0.4), moss * 0.8);
    gSlope += (fine.yz - 0.5) * moss * 0.9;
    float lichen = smoothstep(0.7, 0.76, fine.z * 0.35 + mid.w * 0.65) * smoothstep(0.45, 0.7, broad.w);
    detail *= mix(vec3(1.0), vec3(1.5, 1.6, 1.45), lichen * 0.6);
    // the rain draws soot down the hollows
    float run = smoothstep(0.45, 0.8, vnoise(vec2(uv.x * 4.9, uv.y * 0.35)));
    detail *= 1.0 - 0.3 * run * (0.4 + 0.6 * low);
    dAo = mix(0.3, 1.0, smoothstep(0.02, 0.62, st.h));
    #ifdef HIFI
    if (close > 0.0 && toKey.z > 0.0) dKey = mix(1.0, shade(at, toKey, st.h, lod), close);
    #else
    // without relief no light bends over a tile: paint the roll of each row, and no more shine than matt clay has
    dAo = 0.85;
    detail *= 0.8 + 0.24 * whole * sin(6.2832 * (q.x * 6.0 - 0.1)) - 0.16 * whole * smoothstep(0.75, 1.0, fract(q.y * 5.0 + 0.054 * cos(6.2832 * (q.x * 6.0 - 0.33)) - 0.01));
    #endif
    // further off a tile is a few pixels: its shine spreads, or it would sparkle
    gRough = mix(0.62 + 0.3 * low, 0.34 + 0.24 * r2.z + 0.4 * low + 0.25 * moss + 0.2 * smoothstep(0.35, 0.75, broad.y) + 0.3 * smoothstep(4.0, 16.0, dist), uWet);
    #ifndef HIFI
    gRough = max(gRough, 0.72);
    #endif
  }
  if (k == 16.0) {
    // a ridge tile, or one that came loose: plain clay, each another one, dark where it dips under the next
    vec4 r = pick(vec2(sd, 41.0));
    detail *= mix(0.6, 0.95, r.x) * mix(vec3(1.0, 1.0, 1.0), vec3(1.2, 1.0, 0.76), r.y);
    detail *= (0.62 + 0.5 * fine.x + 0.5 * (mid.z - 0.5)) * mix(0.8, 1.15, smoothstep(0.3, 0.7, broad.y));
    float moss = smoothstep(0.52, 0.72, 0.5 * broad.z + 0.5 * mid.y);
    detail *= mix(vec3(1.0), vec3(0.6, 0.84, 0.4), moss * 0.75);
    // soot where the rain ran, and chips along the edges
    detail *= 1.0 - 0.45 * smoothstep(0.45, 0.75, vnoise(uv * vec2(13.0, 3.0) + sd * 40.0)) * (0.5 + 0.5 * mid.x);
    gSlope = (fine.yz - 0.5) * (0.5 + 0.7 * moss) + (mid.xy - 0.5) * 0.4;
    dAo = mix(0.45, 1.0, smoothstep(-0.5, 0.6, n.y));
    gRough = mix(0.9, 0.55 + 0.3 * mid.w + 0.25 * moss, uWet);
  }`;

/** The cat: hair that lies along the body, with darker stripes around it. */
export const FUR = /* glsl */ `
  if (k == 17.0) {
    vec4 hair = vnoise4(vec2(uv.x * 210.0, uv.y * 46.0));
    vec4 lock = vnoise4(vec2(uv.x * 60.0, uv.y * 17.0) + 3.0);
    float stripe = smoothstep(0.35, 0.8, 0.5 + 0.5 * sin(uv.y * 62.0 + 5.0 * vnoise(uv * 9.0)));
    detail *= (0.62 + 0.45 * hair.z + 0.35 * lock.z) * mix(1.1, 0.68, stripe);
    gSlope += (hair.xy - 0.5) * vec2(0.9, 0.3) + (lock.xy - 0.5) * vec2(0.6, 0.4);
  }`;

/** Sheets of lead with a roll over every seam; they never lie quite flat, and the rain stands in the dents. */
export const LEAD = /* glsl */ `
  if (k == 9.0) {
    float wide = fwidth(uv.x), flat_ = step(0.9, n.y);
    float sx = (fract(uv.x / 0.6) - 0.5) * 0.6;                     // metres from the nearest seam
    float shown = smoothstep(0.03, 0.006, wide);
    float roll = (1.0 - smoothstep(0.018, 0.024, abs(sx))) * shown;
    vec2 sheet = vec2(floor(uv.x / 0.6 + 0.5), floor(uv.y / 2.1 + 0.37 * mod(floor(uv.x / 0.6 + 0.5), 2.0)));
    vec4 r = pick(sheet + 13.0);
    float sy = (fract(uv.y / 2.1 + 0.37 * mod(floor(uv.x / 0.6 + 0.5), 2.0)) - 0.5) * 2.1;
    float lap = (1.0 - smoothstep(0.006, 0.014, abs(abs(sy) - 1.045))) * shown * flat_;
    vec4 dent = vnoise4(uv * vec2(3.1, 2.3) + r.xy * 9.0);
    detail *= (0.8 + 0.34 * vnoise(uv * vec2(2.0, 0.4))) * mix(0.84, 1.14, r.z) * mix(1.0, 1.2, roll) * (1.0 - 0.45 * lap);
    // white bloom, and dark runs of dirt
    detail *= 1.0 + 0.5 * smoothstep(0.62, 0.85, dent.w * 0.6 + fine.x * 0.4);
    detail *= 1.0 - 0.34 * smoothstep(0.5, 0.8, vnoise(vec2(uv.x * 7.0, uv.y * 0.6)) * 0.7 + mid.y * 0.3);
    gSlope += (dent.xy - 0.5) * 0.34 * flat_ + (fine.yz - 0.5) * 0.1;
    gSlope.x += -clamp(sx / 0.018, -1.0, 1.0) * 1.5 * roll;
    // the roll throws its shadow on the sheet beside it, and dirt lies along it
    float side = sx * -sign(toKey.x), reach = 0.02 + 0.03 * abs(toKey.x) / max(toKey.z, 0.15);
    dKey *= 1.0 - 0.8 * flat_ * shown * (1.0 - roll) * step(0.0, side) * (1.0 - smoothstep(reach * 0.8, reach, side));
    dAo = 1.0 - 0.5 * (1.0 - roll) * shown * (1.0 - smoothstep(0.018, 0.07, abs(sx)));
    if (n.y > 0.9) {
      puddle = smoothstep(0.56, 0.66, 0.6 * vnoise(uv * 0.45) + 0.4 * vnoise(uv * 1.6 + 3.0)) * (1.0 - roll);
      detail *= mix(1.0, 0.5, puddle);
      gSlope *= 1.0 - puddle;
    }
    gRough = mix(0.42 + 0.3 * dent.z, 0.04, puddle);
  }`;
