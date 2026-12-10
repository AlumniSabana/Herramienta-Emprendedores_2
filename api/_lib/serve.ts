import type { IncomingMessage, ServerResponse } from 'node:http';
import { SupabaseTokenVerifier } from './auth/SupabaseTokenVerifier';
import type { TokenVerifier } from './auth/TokenVerifier';
import { bearer } from './bearer';
import type { HandleResult } from './handleSubmission';

export type Req = IncomingMessage & { body?: unknown };

type Run = (input: { body: unknown; accessToken: string | undefined }, verifier: TokenVerifier) => Promise<HandleResult>;

/**
 * Cuerpo común de las Vercel Functions: solo POST, verificador de sesión, respuesta JSON.
 * Un fallo inesperado (p. ej. faltan variables de entorno) se registra en los logs y responde 500 con un
 * mensaje claro, en vez de tumbar la función con FUNCTION_INVOCATION_FAILED.
 */
export async function serve(req: Req, res: ServerResponse, run: Run): Promise<void> {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Allow', 'POST');
    res.end();
    return;
  }
  let result: HandleResult;
  try {
    const verifier = new SupabaseTokenVerifier(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY);
    result = await run({ body: req.body, accessToken: bearer(req.headers.authorization) }, verifier);
  } catch (e) {
    console.error('Fallo inesperado en la función de guardado:', e);
    const config = e instanceof Error && e.message.startsWith('Faltan ');
    result = {
      status: 500,
      body: { error: config ? e.message : 'No pudimos registrar tu diagnóstico. Tu resultado sigue disponible en pantalla.' },
    };
  }
  res.statusCode = result.status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(result.body));
}
