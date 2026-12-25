// node server/build.mjs: dist-api/functions/api.mjs (the live site's function), setup.mjs (the first copy), content.mjs (lesson changes), pc.mjs (backup and owner password) and dev.mjs (local tests)
import { build } from "esbuild";
const one = (from, to) => build({
  entryPoints: [from], outfile: to, bundle: true, platform: "node", target: "node22", format: "esm", logLevel: "error",
  loader: { ".wasm": "binary" },
  banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' }, // mysql2 is CommonJS
});
await Promise.all([one("server/functions/api.ts", "dist-api/functions/api.mjs"), one("server/setup-run.ts", "dist-api/setup.mjs"), one("server/content-run.ts", "dist-api/content.mjs"), one("server/pc-run.ts", "dist-api/pc.mjs"), one("server/dev.ts", "dist-api/dev.mjs")]);
console.log("built dist-api");
