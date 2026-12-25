/**
 * GLSL of the kit's material (`detailMaterial` in materials.ts). A model only says what each surface
 * is made of (`kind`) and which colour it has; everything else comes from here: the material from the
 * picture library (`surface.ts`), laid out from the position in the world or on the part (`parts.ts`),
 * and what weather, water and fire did to it.
 */
import { NOISE, STOF, BEND } from "./surface";
import { PANE, PANE_PARS } from "./panes";

/** Surface families, stored per vertex as `kind` (see SURFACE in materials.ts); the fraction is a random number per part. */
export const KIND = { brick: 1, roof: 2, wood: 3, stone: 4, window: 5, soot: 6, cobble: 7, plaster: 8, metal: 9, bark: 10, cloth: 11, jute: 12, rubble: 13, paint: 14, broken: 15 } as const;
/** The part's random number is stored as this much of a whole `kind`. */
export const SEED = 0.4;

export const fragCommon = /* glsl */ `
varying float vKind;
varying float vSeed;
varying vec3 vWPos;
varying vec3 vWNor;
varying vec3 vPat;
varying vec4 vPart;
uniform vec3 uFire[4];
uniform float uWindowGlow;
uniform float uTimeW;
uniform float uWaterLine;
uniform float uWet;
uniform float uFrost;
uniform float uFloor;
float dRough;
float uFireNear;
vec2 gSlope;
vec2 gUv;
${NOISE}
${STOF}
${BEND}
${PANE_PARS}
// kind -> layer of the library, and how much of its colour and relief shows
const int LAYER[16] = int[16](-1, 0, 1, 2, 3, -1, 2, 4, 5, 5, 6, 7, 7, 8, 2, -1);
const float SHOW[16] = float[16](0.0, 1.0, 1.0, 1.0, 1.0, 0.0, 0.9, 1.0, 1.0, 0.5, 1.0, 0.3, 1.0, 1.0, 0.3, 0.0);`;

export const fragColor = /* glsl */ `
dRough = -1.0;
gRoom = vec3(0.0);
gGlass = 0.0;
{
  float k = floor(vKind + 0.5);
  float sd = floor(vSeed * 255.0 + 0.5);                 // the number of this part, 0 to 255
  vec3 n = normalize(vWNor);
  // each face gets its own plane: u along the face, v up it (up the slope on a roof)
  vec3 t = abs(n.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), n));
  vec2 uv = vec2(dot(vPat, t), dot(vPat, cross(n, t)));
  if (k == 10.0 || k == 12.0 || k == 13.0) {
    // round and lumpy things: that plane would turn along with every curve and wring the picture out
    vec3 a = abs(n);
    uv = a.y > max(a.x, a.z) ? vPat.xz : a.x > a.z ? vPat.zy : vPat.xy;
  }
  bool onPart = vPart.z > 0.0;
  bool loose = onPart && min(vPart.z, vPart.w) < 0.24;
  int layer = LAYER[int(k)];
  if (k == 4.0 && loose) layer = 5;                       // a lintel or a sill is one piece of stone
  vec2 seed = vec2(0.0);
  vec2 at = uv;
  if (layer == 2 && onPart) {
    // timber: the grain runs along the part; a beam is one board, a door or a deck several
    vec4 r = pick(vec2(sd, 17.0));
    float board = (floor(r.x * 6.0) + 0.5) * 0.16;
    at = vec2(vPart.z < 0.17 ? board + vPart.x * min(1.0, 0.068 / vPart.z) : vPart.x + vPart.z, vPart.y + r.y * 5.0);
    seed = vec2(sd);
  } else if (layer >= 5) seed = vec2(sd);
  if (k == 11.0) at *= 0.5;
  gUv = at;
  Stof st = stofAt(max(layer, 0), at, seed);
  float show = SHOW[int(k)];
  vec3 detail = mix(vec3(1.0), st.col, layer < 0 ? 0.0 : show);
  gSlope = layer < 0 ? vec2(0.0) : st.slope * show;
  float low = layer < 0 ? 0.0 : 1.0 - smoothstep(0.12, 0.6, st.h);      // joints and hollows
  float dist = length(vWPos - cameraPosition);
  vec4 broad = vnoise4(uv * 0.31 + 4.0);                               // drifts of several metres
  vec4 mid = vnoise4(uv * 1.35);
  vec4 fine = vnoise4(uv * 8.5);
  float grain = 0.5 * fine.x + 0.5 * mid.x;
  uFireNear = 0.0;
  for (int i = 0; i < 4; i++) uFireNear = max(uFireNear, uFire[i].z * 0.5 * smoothstep(7.0, 1.5, distance(vWPos.xz, uFire[i].xy)));

  if (k == 11.0) {
    // canvas: sagging folds between the ribs, rain stains toward the lower edge
    float fold = 0.5 + 0.5 * sin(uv.x * 5.2 + 0.6 * sin(uv.y * 2.0));
    detail *= (0.74 + 0.3 * fold) * (0.74 + 0.45 * vnoise(uv * vec2(2.6, 0.8)));
    gSlope += vec2(cos(uv.x * 5.2 + 0.6 * sin(uv.y * 2.0)) * 0.16, 0.0);
  }
  if (k == 12.0) {
    // a bag bulges and creases, and is dusty where it was grabbed
    vec4 crease = vnoise4(uv * vec2(4.0, 7.0) + 1.5 * mid.y);
    detail *= 0.72 + 0.42 * crease.x;
    gSlope += (crease.yz - 0.5) * 0.5;
  }
  // no two stretches of wall or roof weather alike: slow drifts of light and of warm and cool
  float patina = broad.x - 0.5;
  detail *= (0.94 + 0.12 * grain) * (1.0 + 0.3 * patina) * mix(vec3(1.0), vec3(1.06, 1.0, 0.92), clamp(patina * 2.0, -1.0, 1.0));
  float wall = 1.0 - smoothstep(0.3, 0.6, abs(n.y));
  float dWet = 0.0;
  if (wall > 0.0 && (k == 1.0 || k == 3.0 || k == 4.0 || k == 8.0)) {
    // rising damp at the foot of walls and quays, rain streaks running down from sills and eaves
    float damp = 1.0 - smoothstep(0.0, 0.7 + 0.8 * vnoise(vec2(uv.x * 1.7, 0.0)), vWPos.y);
    float streak = smoothstep(0.42, 0.8, vnoise(vec2(uv.x * 6.0, vWPos.y * 0.3)) * (0.6 + 0.6 * vnoise(vec2(uv.x * 1.3 + 7.0, vWPos.y * 0.8))));
    detail *= mix(vec3(1.0), vec3(0.56, 0.6, 0.52), damp * wall);
    detail *= 1.0 - 0.24 * streak * wall;
    // moss in the joints of the damp part
    detail *= mix(vec3(1.0), vec3(0.62, 0.86, 0.38), damp * low * smoothstep(0.35, 0.65, mid.z) * 0.8);
  }
  // hardly any light reaches the corner of a wall and the ground
  if (wall > 0.0) detail *= 1.0 - 0.45 * wall * exp(-max(vWPos.y - uFloor, 0.0) * 5.0) * step(uFloor - 0.02, vWPos.y);
  if (wall > 0.0 && uWindowGlow > 0.0 && uFireNear > 0.0 && k != 5.0 && k != 15.0) {
    // soot around the fires: it licks up the wall above them and thins out in ragged tongues
    float soot = 0.0;
    for (int i = 0; i < 4; i++) soot += uFire[i].z * 0.42 * smoothstep(7.5, 0.5, distance(vWPos.xz, uFire[i].xy) - vWPos.y * 0.12);
    soot = smoothstep(0.25, 0.85, soot * (0.45 + 0.9 * vnoise(vec2(uv.x * 1.1, vWPos.y * 0.35))) * (0.7 + 0.5 * grain));
    detail *= 1.0 - 0.82 * soot;
  }
  float wl = vWPos.y - uWaterLine;
  if (wall > 0.0 && wl > -2.0 && wl < 1.4) {
    // where walls stand in the canal: soaked and dark just above the water, a ragged band of green
    // algae at the waterline, moss in the joints above it, the stone below it slimy and shining
    dWet = (1.0 - smoothstep(0.0, 0.5 + 0.4 * vnoise(vec2(uv.x * 2.7, 3.0)), wl)) * wall;
    float algae = (1.0 - smoothstep(0.02, 0.2 + 0.22 * vnoise(vec2(uv.x * 5.0, 1.0)), wl)) * wall;
    float moss = (1.0 - smoothstep(0.2, 0.9 + 0.5 * broad.y, wl)) * smoothstep(0.35, 0.7, low * 0.7 + mid.z * 0.5) * wall;
    detail *= mix(vec3(1.0), vec3(0.5, 0.54, 0.48), dWet);
    detail *= mix(vec3(1.0), vec3(0.5, 0.86, 0.32), max(algae * 0.85, moss * 0.8));
    gSlope *= 1.0 - 0.6 * algae;
  }
  if (k == 2.0) {
    // moss gathers under the edges of the tiles and in the hollows; lichen in round spots
    float moss = smoothstep(0.5, 0.75, 0.6 * broad.z + 0.25 * mid.y + 0.3 * low);
    detail *= mix(vec3(1.0), vec3(0.66, 0.88, 0.4), moss * 0.75);
    float lichen = smoothstep(0.7, 0.76, fine.z * 0.35 + mid.w * 0.65) * smoothstep(0.45, 0.7, broad.w);
    detail *= mix(vec3(1.0), vec3(1.5, 1.6, 1.45), lichen * 0.6);
  }
  if (k == 6.0) detail *= vec3(0.55, 0.52, 0.5) * (0.6 + 0.6 * st.h);
  float puddle = 0.0;
  if (k == 9.0) {
    // lead: sheets with raised seams every 0.6 m, dull grey with a white bloom; on a flat roof
    // the rain stands in shallow puddles that mirror the moon and the searchlight
    float wide = fwidth(uv.x / 0.6);
    float seam = smoothstep(0.475 - wide, 0.5, abs(fract(uv.x / 0.6) - 0.5)) * smoothstep(0.5, 0.1, wide);
    detail *= (0.86 + 0.28 * vnoise(uv * vec2(2.0, 0.4))) * mix(1.0, 1.14, seam);
    if (n.y > 0.9) {
      puddle = smoothstep(0.55, 0.68, 0.6 * vnoise(uv * 0.45) + 0.4 * vnoise(uv * 1.6 + 3.0)) * (1.0 - seam);
      detail *= mix(1.0, 0.55, puddle);
      gSlope *= 1.0 - puddle;
    }
  }
  diffuseColor.rgb *= detail;
  // roughness per material: joints stay matt, tiles are damp, glass and lead shine
  if (k == 1.0) dRough = 0.86 + 0.12 * low;
  else if (k == 2.0) dRough = mix(0.62 + 0.3 * low, 0.25 + 0.5 * low + 0.3 * smoothstep(0.35, 0.75, broad.y), uWet);
  // tarred boards (dark, and hardly brown) stay dull, whatever the angle of the sun
  else if (k == 3.0) dRough = max(0.74 + 0.2 * low, 0.97 * step(vColor.r, 2.4 * vColor.b) * smoothstep(0.075, 0.06, vColor.r));
  else if (k == 4.0) dRough = 0.78 + 0.14 * low;
  else if (k == 6.0) dRough = 0.93;
  else if (k == 7.0) dRough = 0.62 + 0.3 * low;
  else if (k == 8.0) dRough = 0.9;
  else if (k == 9.0) dRough = mix(0.5, 0.04, puddle);
  else if (k == 14.0) dRough = 0.42 + 0.3 * mid.x;
  else if (k >= 10.0) dRough = 0.95;
  if (dWet > 0.0) dRough = mix(dRough < 0.0 ? 0.86 : dRough, 0.18, dWet);
  if (uFrost > 0.0 && (k == 1.0 || k == 2.0 || k == 4.0 || k == 7.0 || k == 10.0 || k == 13.0)) {
    // what is left of the snow, on what lies flat or slopes a little: it shrinks back into the hollows
    float lies = smoothstep(0.35, 0.75, n.y);
    float close = 1.0 - smoothstep(16.0, 42.0, dist);                    // far off the hollows of single tiles run together
    float left = 0.50 * broad.w + 0.34 * mid.w + 0.08 + 0.26 * (fine.y - 0.5) * (1.0 - smoothstep(45.0, 90.0, dist)) + 0.16 * mix(0.45, low, close);
    float white = lies * smoothstep(0.0, mix(0.08, 0.055, close), left - 1.0 + 0.62 * uFrost);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.60, 0.64, 0.70) * (0.86 + 0.2 * fine.z), white);
    gSlope *= 1.0 - 0.8 * white;
    dRough = mix(dRough < 0.0 ? 0.86 : dRough, 0.72, white);
  }
  ${PANE}
}`;

export const fragRoughness = /* glsl */ `
if (dRough >= 0.0) roughnessFactor = dRough;`;

export const fragNormal = /* glsl */ `
#ifdef HIFI
normal = bendNormal(normal, -vViewPosition, gUv, gSlope);
roughnessFactor = calmRoughness(roughnessFactor, normal);
#endif`;

export const fragLight = /* glsl */ `
totalEmissiveRadiance += gRoom;
if (uWindowGlow > 0.0 && gGlass > 0.0) {
  // the glass picks up the nearest fires, flickering
  float fire = 0.0;
  for (int i = 0; i < 4; i++) {
    float d = distance(vWPos.xz, uFire[i].xy);
    fire += uFire[i].z / (1.0 + d * d * 0.03);
  }
  vec4 fr = pick(vec2(floor(vSeed * 255.0 + 0.5), 9.0));
  float flick = 0.75 + 0.25 * sin(uTimeW * (6.0 + 5.0 * fr.x) + fr.y * 40.0);
  totalEmissiveRadiance += vec3(1.0, 0.4, 0.11) * fire * flick * 0.16 * (0.25 + 0.75 * fr.z) * gGlass;
}`;
