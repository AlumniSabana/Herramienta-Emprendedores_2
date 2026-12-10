import type { ServerResponse } from 'node:http';
import { handleSubmission } from '../_lib/handleSubmission';
import { createRepository } from '../_lib/repositories';
import { serve, type Req } from '../_lib/serve';

/** Vercel Function: POST /api/submissions. Contrato en specs/002-landing-cuentas/contracts/submissions-api.yaml. */
export default function handler(req: Req, res: ServerResponse): Promise<void> {
  return serve(req, res, (input, verifier) =>
    handleSubmission(input, { verifier, repositoryFor: (token) => createRepository(process.env, token) }),
  );
}
