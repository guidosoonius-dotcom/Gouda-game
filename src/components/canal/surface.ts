/**
 * GLSL shared by everything that wears a material of the picture library (`library.ts`): the kit
 * (`detailShader.ts`), the wet streets (`WetStreet.ts`) and the ground of De rit.
 */
import { SLOPE } from "./library";

/** Random numbers and smooth noise, one texture fetch each. */
export const NOISE = /* glsl */ `
uniform highp sampler2D uRnd;
vec4 pick(vec2 cell) { return texelFetch(uRnd, ivec2(floor(cell)) & 255, 0); }
float h21(vec2 p) { return pick(p).r; }
vec4 vnoise4(vec2 p) {
  vec2 i = floor(p), f = p - i;
  return textureLod(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0, 0.0);
}
float vnoise(vec2 p) { return vnoise4(p).r; }`;

/**
 * `stofAt(layer, uv, seed)`: colour, slopes and height of a material at a place in metres. The photos
 * show whole numbers of courses, tiles, boards, blocks and bricks, so every one that is drawn can
 * take another one of the picture: no wall, roof or street repeats itself. The jumps this makes would
 * upset the choice of mip level, so that is worked out from the unbroken coordinates.
 */
export const STOF = /* glsl */ `
uniform highp sampler2DArray uStof;
uniform vec2 uSize[9];
#ifdef HIFI
uniform highp sampler2DArray uRelief;
#endif
struct Stof { vec3 col; vec2 slope; float h; };
// metres from one course, tile, board, block or brick to the next (0: no regular pattern)
const float GRID[9] = float[9](0.0625, 0.22, 0.16, 0.3, 0.07, 0.0, 0.0, 0.0, 0.0);

vec2 spot(int layer, vec2 q, vec2 seed) {
  seed = floor(seed);
  if (layer == 0) {
    // brick: 18 courses, long and short ones in turn; ten half bricks across
    vec4 r = pick(vec2(q.y * 18.0, 3.0) + seed);
    return q + vec2(floor(r.x * 10.0) / 10.0, floor(r.y * 9.0) / 9.0);
  }
  if (layer == 1) {
    // pantiles: 6 across, 5 up; their lower edge waves along with the tile
    vec4 r = pick(vec2(q.y * 5.0 + 0.054 * cos(6.2832 * (q.x * 6.0 - 0.33)) - 0.01, 11.0) + seed);
    return q + vec2(floor(r.x * 6.0) / 6.0, floor(r.y * 5.0) / 5.0);
  }
  if (layer == 2) {
    // six boards side by side
    vec4 r = pick(vec2(q.x * 6.0, 7.0) + seed);
    return q + vec2(floor(r.x * 6.0) / 6.0, r.y);
  }
  if (layer == 3) {
    // dressed stone: 6 courses of 3 blocks, every other course half a block along
    vec4 r = pick(vec2(q.y * 6.0, 5.0) + seed);
    return q + vec2(floor(r.x * 3.0) / 3.0, floor(r.y * 3.0) / 3.0);
  }
  if (layer == 4) {
    // clinkers in herringbone, one wide and three long: which brick is this?
    vec2 l = vec2(q.x * 3.0, -q.y * 11.0);
    vec2 c = floor(vec2(l.y + 3.0 * l.x, l.y - 3.0 * l.x));
    float k = mod(c.x - c.y, 6.0);
    vec2 id = k < 2.5 ? vec2(c.x - k, c.y) : vec2(c.x + 91.0, c.y - 5.0 + k);
    vec4 r = pick(id + seed);
    return q + vec2(floor(r.x * 3.0) / 3.0, floor(r.y * 11.0) / 11.0);
  }
  return q + seed * vec2(0.37, 0.61);
}

/** As \`stofAt\`, for a place that jumps: \`plain\` are the unbroken coordinates it was worked out from. */
Stof stofBy(int layer, vec2 uv, vec2 seed, vec2 plain) {
  vec2 s = uSize[layer];
  // a little sharper than the rules say: the picture moves, and film grain covers what shimmers
  vec2 dx = dFdx(plain) / s * 0.8, dy = dFdy(plain) / s * 0.8;
  vec3 at = vec3(spot(layer, uv / s, seed), float(layer));
  Stof o;
  o.col = textureGrad(uStof, at, dx, dy).rgb * 3.0;
#ifdef HIFI
  vec4 r = textureGrad(uRelief, at, dx, dy);
  o.slope = (r.rg - 0.498) * ${(2 * SLOPE).toFixed(1)};
  o.h = r.b;
#else
  o.slope = vec2(0.0);
  o.h = clamp(dot(o.col, vec3(0.2126, 0.7152, 0.0722)) * 0.7, 0.0, 1.0);
#endif
  if (GRID[layer] > 0.0) {
    // where a pixel is about as wide as a brick the courses would only draw rings (moire): let them go
    vec2 ax = dx * s, ay = dy * s;
    float gone = smoothstep(0.24, 0.72, sqrt(max(dot(ax, ax), dot(ay, ay))) / GRID[layer]);
    o.col = mix(o.col, vec3(1.0), gone * 0.75);
    o.slope *= 1.0 - gone;
    o.h = mix(o.h, 0.55, gone);
  }
  return o;
}
Stof stofAt(int layer, vec2 uv, vec2 seed) { return stofBy(layer, uv, seed, uv); }`;

/** Bends a view-space normal by the slopes of a pattern laid out along `uv` (in metres). */
export const BEND = /* glsl */ `
vec3 bendNormal(vec3 n, vec3 pos, vec2 uv, vec2 slope) {
  vec3 e0 = dFdx(pos), e1 = dFdy(pos);
  vec2 s0 = dFdx(uv), s1 = dFdy(uv);
  vec3 p1 = cross(e1, n), p0 = cross(n, e0);
  vec3 t = p1 * s0.x + p0 * s1.x, b = p1 * s0.y + p0 * s1.y;
  float m = max(dot(t, t), dot(b, b));
  return m <= 0.0 ? n : normalize(n - (t * slope.x + b * slope.y) * inversesqrt(m));
}
// where the relief is finer than a pixel its highlights would sparkle: spread them out instead
float calmRoughness(float rough, vec3 n) {
  vec3 d = fwidth(n);
  return min(1.0, sqrt(rough * rough + min(dot(d, d) * 2.0, 0.6)));
}`;
