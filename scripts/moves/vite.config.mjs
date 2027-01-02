// The motion lab: a bare page to look at the courier's movements, frame by frame (see film.cjs). Not part of the game.
import path from "node:path";
const root = path.resolve(import.meta.dirname, "../..");
export default {
  root: import.meta.dirname,
  publicDir: path.join(root, "public"),
  cacheDir: path.join(root, "node_modules/.vite-moves"),
  resolve: { alias: { "@": path.join(root, "src") } },
  define: { "process.env.NODE_ENV": '"development"', "process.env": "{}" },
  esbuild: { jsx: "automatic" },
  server: { port: 3150, strictPort: true, host: "127.0.0.1", hmr: false },
  logLevel: "warn",
};
