import type { IncomingMessage, ServerResponse } from 'node:http';
import { SupabaseTokenVerifier } from './_lib/auth/SupabaseTokenVerifier';
import { bearer } from './_lib/bearer';
import { handleVentureSubmission } from './_lib/handleVentureSubmission';
import { createVentureRepository } from './_lib/repositories';

type Req = IncomingMessage & { body?: unknown };

/** Vercel Function: POST /api/venture-submissions (diagnóstico de emprendimiento). */
export default async function handler(req: Req, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Allow', 'POST');
    res.end();
    return;
  }
  const verifier = new SupabaseTokenVerifier(process.env.SUPABASE_URL ?? '', process.env.SUPABASE_PUBLISHABLE_KEY ?? '');
  const result = await handleVentureSubmission(
    { body: req.body, accessToken: bearer(req.headers.authorization) },
    { verifier, repositoryFor: (token) => createVentureRepository(process.env, token) },
  );
  res.statusCode = result.status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(result.body));
}
