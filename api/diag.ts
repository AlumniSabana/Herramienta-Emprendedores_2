import type { IncomingMessage, ServerResponse } from 'node:http';

/**
 * TEMPORAL: diagnóstico del despliegue. Intenta cargar las funciones reales y devuelve el error de carga
 * (si lo hay) en la respuesta, sin tener que abrir los logs de Vercel. BORRAR cuando el guardado funcione.
 */
export default async function handler(_req: IncomingMessage, res: ServerResponse): Promise<void> {
  const out: Record<string, unknown> = {
    node: process.version,
    env: {
      SUPABASE_URL: Boolean(process.env.SUPABASE_URL),
      SUPABASE_PUBLISHABLE_KEY: Boolean(process.env.SUPABASE_PUBLISHABLE_KEY),
      SUBMISSION_REPOSITORY: process.env.SUBMISSION_REPOSITORY ?? null,
    },
  };
  for (const name of ['./_lib/serve', './submissions', './venture-submissions']) {
    try {
      await import(name);
      out[name] = 'carga bien';
    } catch (e) {
      out[name] = String((e as Error)?.stack ?? e).slice(0, 1200);
    }
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(out, null, 2));
}
