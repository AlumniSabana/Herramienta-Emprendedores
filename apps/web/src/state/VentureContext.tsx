import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { venture, type VentureAnswers, type VentureResult } from '@emprendedor/core';
import type { SaveStatus } from './DiagnosticContext';

interface State {
  ventureName: string;
  answers: VentureAnswers;
  result: VentureResult | null;
  saveStatus: SaveStatus;
}

interface VentureValue extends State {
  setVentureName: (name: string) => void;
  setAnswer: (itemId: string, value: number) => void;
  setResult: (result: VentureResult, ventureName?: string) => void;
  setSaveStatus: (status: SaveStatus) => void;
  /** Rehacer: borra respuestas y resultado en memoria (conserva el nombre; lo guardado en la cuenta no se toca). */
  restart: () => void;
  /** Al cerrar sesión: no debe quedar nada de la persona en el navegador. */
  clearAll: () => void;
}

const KEY = 'diagnostico-emprendimiento-v1';
const EMPTY: State = { ventureName: '', answers: {}, result: null, saveStatus: 'idle' };

// sessionStorage: sobrevive a una recarga y a una sesión vencida a mitad del diagnóstico, y se borra al cerrar la pestaña.
function load(): State {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<State>) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

const Ctx = createContext<VentureValue | null>(null);

export function VentureProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* sin almacenamiento: el diagnóstico sigue funcionando en memoria */
    }
  }, [state]);

  const setVentureName = useCallback((ventureName: string) => setState((s) => ({ ...s, ventureName })), []);
  const setAnswer = useCallback(
    (id: string, value: number) => setState((s) => ({ ...s, answers: { ...s.answers, [id]: value }, result: null })),
    [],
  );
  const setResult = useCallback(
    (result: VentureResult, ventureName?: string) =>
      setState((s) => ({ ...s, result, ventureName: ventureName ?? s.ventureName })),
    [],
  );
  const setSaveStatus = useCallback((saveStatus: SaveStatus) => setState((s) => ({ ...s, saveStatus })), []);
  const restart = useCallback(() => setState((s) => ({ ...EMPTY, ventureName: s.ventureName })), []);
  const clearAll = useCallback(() => setState(EMPTY), []);

  const value = useMemo(
    () => ({ ...state, setVentureName, setAnswer, setResult, setSaveStatus, restart, clearAll }),
    [state, setVentureName, setAnswer, setResult, setSaveStatus, restart, clearAll],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useVenture(): VentureValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useVenture debe usarse dentro de VentureProvider');
  return v;
}

/** Primera dimensión (1-15) con alguna afirmación sin responder, o null si están las 124. */
export function firstIncompleteDimension(answers: VentureAnswers): number | null {
  const dim = venture.dimensions.find((d) => d.items.some((i) => answers[i.id] === undefined));
  return dim ? dim.number : null;
}
