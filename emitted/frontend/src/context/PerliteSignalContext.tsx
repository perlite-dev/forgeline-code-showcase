// Showcase CI Contract Stub — Perlite runtime internals remain private.
import React, { createContext, useContext } from 'react';

interface SignalContextValue {
  signals: Record<string, unknown>;
  emitSignal: (signal: string, payload?: unknown) => void;
}

const SignalContext = createContext<SignalContextValue>({
  signals: {},
  emitSignal: () => undefined,
});

export function PerliteSignalProvider(props: { screenName: string; children?: React.ReactNode }) {
  return React.createElement(SignalContext.Provider, { value: { signals: {}, emitSignal: () => undefined } }, props.children);
}

export function usePerliteSignal(): SignalContextValue {
  return useContext(SignalContext);
}
