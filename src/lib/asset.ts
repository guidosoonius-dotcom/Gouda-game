/**
 * The address of a model or a picture of the 3D scenes, with a stamp of its contents (made in
 * `next.config.ts`). Phones keep these files (`public/sw.js`): without the stamp the first visit after a
 * release would put the models of the last one under the new code, and a scene stays black or crashes.
 */
const STAMPS: Record<string, string> = JSON.parse(process.env.NEXT_PUBLIC_STAMPS || "{}");

export const asset = (path: string) => (STAMPS[path] ? `${path}?v=${STAMPS[path]}` : path);
