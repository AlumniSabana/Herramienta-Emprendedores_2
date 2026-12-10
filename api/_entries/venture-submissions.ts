import type { ServerResponse } from 'node:http';
import { handleVentureSubmission } from '../_lib/handleVentureSubmission';
import { createVentureRepository } from '../_lib/repositories';
import { serve, type Req } from '../_lib/serve';

/** Vercel Function: POST /api/venture-submissions (diagnóstico de emprendimiento). */
export default function handler(req: Req, res: ServerResponse): Promise<void> {
  return serve(req, res, (input, verifier) =>
    handleVentureSubmission(input, { verifier, repositoryFor: (token) => createVentureRepository(process.env, token) }),
  );
}
