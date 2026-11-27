// Showcase CI Contract Stub — Perlite runtime internals remain private.
import type React from 'react';

export function PanelErrorBoundary(props: {
  title?: string;
  basePanel?: string;
  resetKey?: unknown;
  children?: React.ReactNode;
}) {
  return props.children ?? null;
}
