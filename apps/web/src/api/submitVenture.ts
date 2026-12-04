import type { VentureAnswers } from '@emprendedor/core';
import type { SubmitOutcome } from './submitDiagnostic';

/** POST /api/venture-submissions con la sesión de la persona. Nunca lanza: un fallo de guardado no bloquea el resultado. */
export async function submitVenture(accessToken: string, ventureName: string, answers: VentureAnswers): Promise<SubmitOutcome> {
  try {
    const res = await fetch('/api/venture-submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ ventureName, answers }),
    });
    return res.ok ? { ok: true } : { ok: false, unauthorized: res.status === 401 };
  } catch {
    return { ok: false, unauthorized: false };
  }
}
