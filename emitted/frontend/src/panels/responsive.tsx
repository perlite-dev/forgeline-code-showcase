// Showcase CI Contract Stub — Perlite runtime internals remain private.
import type React from 'react';

export function useViewportMode(): { isMobile: boolean; isStacked: boolean } {
  return { isMobile: false, isStacked: false };
}

export function ResponsiveLayoutSplit(props: {
  direction?: string;
  desktopStyle?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  return props.children ?? null;
}

export function ResponsiveMasterDetailSplit(props: {
  direction?: string;
  desktopStyle?: React.CSSProperties;
  masterTitle?: string;
  detailTitle?: string;
  couplingSignals?: string[];
  signals?: Record<string, unknown>;
  masterPane: React.ReactNode;
  detailPane: React.ReactNode;
}) {
  return props.masterPane ?? props.detailPane ?? null;
}
