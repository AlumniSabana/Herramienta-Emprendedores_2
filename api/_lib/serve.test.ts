import type { ServerResponse } from 'node:http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { serve, type Req } from './serve';

const req = (method: string, headers: Record<string, string> = {}, body: unknown = {}) => ({ method, headers, body }) as unknown as Req;

function res() {
  const out = { statusCode: 0, headers: {} as Record<string, string>, body: '' };
  const r = {
    get statusCode() {
      return out.statusCode;
    },
    set statusCode(v: number) {
      out.statusCode = v;
    },
    setHeader: (k: string, v: string) => void (out.headers[k] = v),
    end: (b?: string) => void (out.body = b ?? ''),
  };
  return { r: r as unknown as ServerResponse, out };
}

const saved = { url: process.env.SUPABASE_URL, key: process.env.SUPABASE_PUBLISHABLE_KEY };
beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => undefined));
afterEach(() => {
  vi.restoreAllMocks();
  process.env.SUPABASE_URL = saved.url;
  process.env.SUPABASE_PUBLISHABLE_KEY = saved.key;
});

describe('serve', () => {
  it('405 si no es POST', async () => {
    const { r, out } = res();
    await serve(req('GET'), r, async () => ({ status: 201, body: {} }));
    expect(out.statusCode).toBe(405);
    expect(out.headers.Allow).toBe('POST');
  });

  it('responde 500 con un mensaje claro (no se cae) si faltan las variables de Supabase', async () => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_PUBLISHABLE_KEY;
    const { r, out } = res();
    await serve(req('POST'), r, async () => ({ status: 201, body: {} }));
    expect(out.statusCode).toBe(500);
    expect(JSON.parse(out.body).error).toMatch(/Faltan SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY/);
  });

  it('con las variables puestas pasa el token y el cuerpo y devuelve la respuesta del manejador', async () => {
    process.env.SUPABASE_URL = 'https://ejemplo.supabase.co';
    process.env.SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_prueba';
    const { r, out } = res();
    let seen: unknown;
    await serve(req('POST', { authorization: 'Bearer abc' }, { x: 1 }), r, async (input) => {
      seen = input;
      return { status: 201, body: { ok: true } };
    });
    expect(seen).toEqual({ body: { x: 1 }, accessToken: 'abc' });
    expect(out.statusCode).toBe(201);
    expect(out.headers['Content-Type']).toMatch(/application\/json/);
    expect(JSON.parse(out.body)).toEqual({ ok: true });
  });

  it('un error inesperado del manejador responde 500 genérico y se registra', async () => {
    process.env.SUPABASE_URL = 'https://ejemplo.supabase.co';
    process.env.SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_prueba';
    const { r, out } = res();
    await serve(req('POST'), r, async () => {
      throw new Error('detalle interno');
    });
    expect(out.statusCode).toBe(500);
    expect(JSON.parse(out.body).error).toMatch(/no pudimos registrar/i);
    expect(out.body).not.toContain('detalle interno');
    expect(console.error).toHaveBeenCalled();
  });
});
