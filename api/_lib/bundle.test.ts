import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

// Vercel ejecuta api/*.js con Node ESM puro (sin tsx ni vite): aquí se carga igual, en un proceso aparte.
describe.each(['submissions', 'venture-submissions'])('api/%s.js (empaquetado)', (name) => {
  it('carga en Node y responde 405 a un GET', () => {
    const script = `const h=(await import('./api/${name}.js')).default;let s;await h({method:'GET',headers:{}},{setHeader(){},end(){},set statusCode(v){s=v}});console.log(s)`;
    const out = execFileSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8' });
    expect(out.trim()).toBe('405');
  });
});
