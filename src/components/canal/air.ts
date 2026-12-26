/**
 * The air of a scene: three's fog, plus a layer of mist that lies low over the ground or the water
 * and light that scatters in the haze towards the moon, the sun or the fires. It lives in the fog
 * chunks of every material, so it costs a few instructions per pixel and no pass or draw call.
 */
import * as THREE from "three";

export interface Air {
  /** Thickness of the low mist at the ground (0: none), and the height in metres at which it thins out. */
  mist?: number;
  height?: number;
  /** Colour of the low mist, as it looks on the screen. */
  mistColor?: string;
  /** Where the light in the haze comes from, its colour, how strong and how tight around that direction. */
  sun?: [number, number, number];
  glow?: string;
  scatter?: number;
  focus?: number;
}

const CHUNKS = ["fog_pars_vertex", "fog_vertex", "fog_pars_fragment", "fog_fragment"] as const;
const BASE = Object.fromEntries(CHUNKS.map((k) => [k, THREE.ShaderChunk[k]])) as Record<(typeof CHUNKS)[number], string>;
const f = (v: number) => v.toFixed(4);
/** Fog is mixed in after the tone mapping, in display space: colours go in as they were written. */
const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `vec3( ${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v / 255)).join(", ")} )`;
};

/** Must run before the first shader of a canvas compiles (as `applyGrade` in GameCanvas). */
export function applyAir(air: Air | undefined) {
  Object.assign(THREE.ShaderChunk, BASE);
  if (!air) return;
  const { mist = 0, height = 1.5, mistColor = "#8fa3b8", sun = [0, 0.3, -1], glow = "#ffffff", scatter = 0, focus = 6 } = air;
  const s = new THREE.Vector3(...sun).normalize();
  // from the camera to the vertex, in world axes (the view matrix is a rotation: transposed is inverted)
  THREE.ShaderChunk.fog_pars_vertex = BASE.fog_pars_vertex.replace("varying float vFogDepth;", "varying float vFogDepth;\nvarying vec3 vAir;");
  THREE.ShaderChunk.fog_vertex = BASE.fog_vertex.replace("vFogDepth = - mvPosition.z;", "vFogDepth = - mvPosition.z;\nvAir = mvPosition.xyz * mat3( viewMatrix );");
  THREE.ShaderChunk.fog_pars_fragment = BASE.fog_pars_fragment.replace("varying float vFogDepth;", "varying float vFogDepth;\nvarying vec3 vAir;");
  THREE.ShaderChunk.fog_fragment = BASE.fog_fragment.replace(
    "gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );",
    `{
    float airLen = length( vAir );
    vec3 airDir = vAir / max( airLen, 0.001 );
    // mist that thins out with height, summed along the line of sight; the eye of a mirror (real.ts) hangs
    // below the water: its ray runs down to the surface first, and then up again
    float yp = max( cameraPosition.y + vAir.y, 0.0 );
    float yc = abs( cameraPosition.y );
    float ep = exp( - yp / ${f(height)} ), ec = exp( - yc / ${f(height)} );
    float slab = cameraPosition.y < - 0.1 ? ${f(height)} * ( 2.0 - ep - ec ) / ( yc + yp )
      : abs( yc - yp ) < 0.05 ? ep : ${f(height)} * ( ep - ec ) / ( yc - yp );
    vec2 airAt = ( cameraPosition + vAir ).xz;
    float drift = 0.8 + 0.35 * sin( airAt.x * 0.21 + airAt.y * 0.13 ) * sin( airAt.y * 0.17 - airAt.x * 0.09 );
    float haze = 1.0 - exp( - ${f(mist)} * slab * airLen * drift );
    float toward = pow( max( dot( airDir, vec3( ${f(s.x)}, ${f(s.y)}, ${f(s.z)} ) ), 0.0 ), ${f(focus)} ) * ${f(scatter)};
    vec3 airFar = mix( fogColor, ${rgb(glow)}, toward );
    vec3 airNear = mix( ${rgb(mistColor)}, ${rgb(glow)}, toward * 0.6 );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, airNear, haze );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, airFar, fogFactor );
    }`,
  );
}
