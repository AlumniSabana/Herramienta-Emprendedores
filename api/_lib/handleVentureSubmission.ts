import { randomUUID } from 'node:crypto';
import { scoreVenture, ventureRequestSchema, type VentureSubmission } from '../../packages/core/src';
import type { TokenVerifier } from './auth/TokenVerifier';
import type { HandleResult } from './handleSubmission';
import type { VentureRepository } from './repositories/VentureRepository';

export interface VentureDeps {
  verifier: TokenVerifier;
  /** Repositorio que guarda con la identidad de esa persona (su access_token). */
  repositoryFor: (accessToken: string) => VentureRepository;
  now?: () => Date;
  newId?: () => string;
}

const SESSION_ERROR = 'Necesitas iniciar sesión para guardar tu resultado.';

/** Verifica la sesión → valida nombre y respuestas → puntúa con la lógica compartida → guarda. */
export async function handleVentureSubmission(
  input: { body: unknown; accessToken: string | undefined },
  deps: VentureDeps,
): Promise<HandleResult> {
  const token = input.accessToken?.trim();
  const user = token ? await deps.verifier.verify(token) : null;
  if (!token || !user) return { status: 401, body: { error: SESSION_ERROR } };

  const parsed = ventureRequestSchema.safeParse(input.body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0] ?? 'body')] ??= issue.message;
    return { status: 400, body: { error: 'El envío no es válido. Revisa los datos e inténtalo de nuevo.', fields } };
  }
  const { ventureName, answers } = parsed.data;

  const submission: VentureSubmission = {
    id: (deps.newId ?? randomUUID)(),
    userId: user.userId,
    ventureName,
    answers,
    ...scoreVenture(answers),
    createdAt: (deps.now ?? (() => new Date()))().toISOString(),
  };

  try {
    await deps.repositoryFor(token).save(submission);
  } catch {
    return { status: 500, body: { error: 'No pudimos registrar tu diagnóstico. Tu resultado sigue disponible en pantalla.' } };
  }
  const { id, ventureName: name, dimensions, createdAt } = submission;
  return { status: 201, body: { id, ventureName: name, dimensions, createdAt } };
}
