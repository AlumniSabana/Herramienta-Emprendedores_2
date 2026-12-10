// Empaqueta cada función de api/_entries en un solo archivo api/<nombre>.js (ESM, sin imports relativos).
// Por qué: Vercel compila el TypeScript archivo por archivo y Node (ESM) no resuelve imports sin extensión.
import { build } from 'esbuild';

for (const name of ['submissions', 'venture-submissions']) {
  await build({
    entryPoints: [`api/_entries/${name}.ts`],
    outfile: `api/${name}.js`,
    bundle: true,
    platform: 'node',
    target: 'node22',
    format: 'esm',
    minify: true,
    legalComments: 'none',
    banner: { js: "import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);" },
    logLevel: 'warning',
  });
}
