import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

/** Files of the 3D scenes keep their name when they change: each gets a stamp of its contents (`src/lib/asset.ts`). */
const STAMPED = ["models", "img/kit", "img/canal", "img/bike", "img/rit", "img/rooftop", "img/people"];
const stamps = Object.fromEntries(
  STAMPED.flatMap((dir) =>
    readdirSync(join(process.cwd(), "public", dir)).map((file) => {
      const bytes = readFileSync(join(process.cwd(), "public", dir, file));
      return [`/${dir}/${file}`, createHash("sha1").update(bytes).digest("hex").slice(0, 8)];
    }),
  ),
);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  env: { NEXT_PUBLIC_STAMPS: JSON.stringify(stamps) },
};

export default nextConfig;
