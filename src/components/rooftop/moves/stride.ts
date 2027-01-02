/**
 * One stride of a walk and of a run, as a few waves per number, read from our own recordings (`scripts/moves/learn.cjs`).
 * Feet and hands as parts of the length of the leg and the arm; 0 is the moment the left foot lands. The feet on the
 * ground do not come from here (they stay on their tile, `feet.ts`): only how a foot travels through the air, and how
 * the hips, the chest and the arms go along.
 */
export type Wave = readonly number[];
interface Stride {
  /** Where in the recording the left foot lands, and where it leaves the ground (parts of a stride). */
  lands: number;
  leaves: number;
  waves: Record<"bounce" | "hipYaw" | "hipRoll" | "chestYaw" | "chestRoll" | "footY" | "footZ" | "tip" | "handX" | "handY" | "handZ" | "elbowX" | "elbowY" | "elbowZ", Wave>;
}

export const RUN: Stride = {
  lands: 0.57,
  leaves: 0.76,
  waves: {
    bounce: [-0.014, 0, 0, -0.0049, -0.0289, 0, 0, 0.0053, 0.0025],
    hipYaw: [0, -0.108, 0.0652, 0, 0, 0.0014, -0.0064, 0, 0],
    hipRoll: [0, -0.0473, 0.0301, 0, 0, -0.0019, -0.0014, 0, 0],
    chestYaw: [0, -0.2215, 0.2882, 0, 0, 0.0205, -0.0159, 0, 0],
    chestRoll: [0, -0.1014, 0.2065, 0, 0, 0.0138, -0.0042, 0, 0],
    footY: [0.2622, 0.1918, 0.1302, 0.04, -0.0072, -0.0144, -0.0018, 0.0094, 0.0002],
    footZ: [-0.2192, -0.5416, 0.2182, 0.0657, 0.0053, -0.0092, 0.0142, -0.0235, 0.002],
    tip: [0.7451, -0.2708, -0.1802, -0.3132, -0.2116, 0.0249, 0.0367, -0.0003, 0.1145],
    handX: [0.1509, -0.2059, 0.1424, -0.0737, -0.0194, -0.0209, -0.0028, -0.0116, -0.0127],
    handY: [-0.4991, 0.1523, -0.3762, -0.0718, -0.0955, 0.0188, 0.0323, 0.003, -0.0054],
    handZ: [0.3503, 0.2448, -0.2983, 0.0198, 0.0453, 0.0446, 0.0197, -0.018, 0.0049],
    elbowX: [0.2471, -0.0405, -0.019, -0.0401, -0.0246, -0.0086, 0.0076, -0.0078, -0.0024],
    elbowY: [-0.3737, -0.0055, -0.0446, -0.0267, -0.0756, -0.0219, 0.0078, 0.003, 0.0024],
    elbowZ: [0.0196, 0.2353, -0.2362, -0.0213, -0.0276, 0.0276, 0.0206, -0.0019, -0.0014],
  },
};

export const WALK: Stride = {
  lands: 0.33,
  leaves: 0.93,
  waves: {
    bounce: [0.0034, 0, 0, 0.0137, 0.0112, 0, 0, -0.0014, -0.0002],
    hipYaw: [0, 0.1019, -0.0844, 0, 0, 0.0126, 0.0214, 0, 0],
    hipRoll: [0, -0.0822, 0.0055, 0, 0, -0.0157, 0.0087, 0, 0],
    chestYaw: [0, 0.0466, 0.0797, 0, 0, 0.0042, 0.0123, 0, 0],
    chestRoll: [0, -0.0107, -0.0131, 0, 0, -0.0006, -0.0033, 0, 0],
    footY: [0.1065, 0.0786, -0.0397, 0.0255, -0.0269, 0.0039, -0.0198, 0.0021, -0.0075],
    footZ: [-0.1154, -0.1181, 0.392, -0.0546, 0.0474, -0.0106, -0.0193, 0.0002, -0.0111],
    tip: [1.0619, 0.0403, -0.1753, 0.0777, 0.047, 0.0392, 0.2085, 0.0097, 0.1139],
    handX: [0.213, -0.0282, 0.0169, -0.016, 0.0145, -0.0115, -0.0005, -0.0034, -0.0041],
    handY: [-0.8448, 0.0423, -0.0634, -0.0314, -0.0478, 0.0005, 0.0022, -0.0025, 0.0012],
    handZ: [0.0863, 0.1959, -0.3206, 0.0111, 0.0493, -0.0095, 0.0111, 0.004, -0.0047],
    elbowX: [0.1542, 0.0241, -0.0643, -0.0076, 0.0042, -0.009, 0.0022, 0.0009, -0.0023],
    elbowY: [-0.4591, -0.0196, 0.0256, -0.0163, -0.0239, 0.0027, 0.0007, -0.0013, 0.0016],
    elbowZ: [-0.1432, 0.0804, -0.1471, 0.004, 0.0272, -0.0005, 0.0082, 0.0031, -0.0003],
  },
};

/** The value of a wave at `phase` (0 to 1 is one stride, counted from where the recording starts). */
export function wave(w: Wave, phase: number) {
  // (each next wave is the last one turned a little further: one sine and cosine will do)
  const c = Math.cos(2 * Math.PI * phase), s = Math.sin(2 * Math.PI * phase);
  let v = w[0], a = c, b = s;
  for (let i = 1; i < w.length; i += 2) {
    v += w[i] * a + w[i + 1] * b;
    [a, b] = [a * c - b * s, a * s + b * c];
  }
  return v;
}

/** A number of the stride `phase` strides after the left foot landed. */
export const at = (s: Stride, name: keyof Stride["waves"], phase: number) => wave(s.waves[name], s.lands + phase);

/**
 * The way a foot goes through the air, `u` from leaving the ground (0) to landing (1): how much of the way it is (it
 * swings back a little first), how high above the straight line (parts of the leg), and how much further it is tipped
 * than that line (radians).
 */
export function swing(s: Stride, u: number, to: { way: number; up: number; tip: number }) {
  const span = s.lands + 1 - s.leaves;
  const read = (name: "footY" | "footZ" | "tip", k: number) => wave(s.waves[name], s.leaves + k * span);
  const over = (name: "footY" | "tip") => read(name, u) - (read(name, 0) + (read(name, 1) - read(name, 0)) * u);
  const [z0, z1] = [read("footZ", 0), read("footZ", 1)];
  to.way = (read("footZ", u) - z0) / (z1 - z0);
  to.up = over("footY");
  to.tip = over("tip");
  return to;
}
