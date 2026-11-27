// Showcase CI Contract Stub — Perlite runtime internals remain private.
interface ToastService {
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
}

export function useToast(): ToastService {
  return {
    success: () => undefined,
    error: () => undefined,
    warning: () => undefined,
    info: () => undefined,
  };
}
