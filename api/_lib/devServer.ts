// Servidor solo para desarrollo local: sirve los mismos handlers que las Vercel Functions.
import { createServer } from 'node:http';
import submissions from '../_entries/submissions';
import ventureSubmissions from '../_entries/venture-submissions';

const PORT = Number(process.env.API_PORT ?? 3001);

const ROUTES: Record<string, typeof submissions> = {
  '/api/submissions': submissions,
  '/api/venture-submissions': ventureSubmissions,
};

createServer(async (req, res) => {
  const handler = ROUTES[(req.url ?? '').split('?')[0]!];
  if (!handler) {
    res.statusCode = 404;
    res.end();
    return;
  }
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  let body: unknown;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    body = undefined;
  }
  await handler(Object.assign(req, { body }), res);
}).listen(PORT, () => console.log(`API de desarrollo en http://localhost:${PORT}`));
