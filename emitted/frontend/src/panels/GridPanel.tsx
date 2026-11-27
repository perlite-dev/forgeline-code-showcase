// Showcase CI Contract Stub — Perlite runtime internals remain private.
interface GridPanelProps {
  title: string;
  columns: unknown[];
  rows: Record<string, unknown>[];
  sourceEntity?: string;
  userPermissions?: string[];
  showSummaryRow?: boolean;
  multiSelect?: boolean;
  defaultSelectAll?: boolean;
  autoSelectFirstRow?: boolean;
  filterable?: boolean;
  searchable?: boolean;
  allowBulkDelete?: boolean;
  allowBulkDuplicate?: boolean;
  headerActionButtons?: unknown[];
  emitSignal?: (signal: string, payload?: unknown) => void;
  onToast?: (msg: string, type?: string) => void;
  onExecuteActionPoint?: (apName: string, payload?: unknown) => Promise<unknown>;
  selectedRowId?: unknown;
  onSelectRow?: (row: Record<string, unknown>) => void;
}

export function GridPanel(_props: GridPanelProps) {
  return null;
}
