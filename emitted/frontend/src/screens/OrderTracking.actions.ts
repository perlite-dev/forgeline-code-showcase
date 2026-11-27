import { useCallback, useRef } from 'react';
import { createScreenActionContext } from '../utils/screenActionRuntime';

export interface OrderTrackingActionDeps {
  dataStore: Record<string, Record<string, unknown>[]>;
  signals: Record<string, unknown>;
  emitSignal: (signal: string, payload?: unknown) => void;
  mutateRecord: (entity: string, data: Record<string, unknown>, isUpdate: boolean) => Promise<unknown>;
  deleteRecord?: (entity: string, id: string) => Promise<unknown>;
  executeEntityFunction?: (
    entity: string,
    fnName: string,
    payload?: Record<string, unknown>,
    id?: string
  ) => Promise<unknown>;
  toast: {
    success: (message: string, title?: string) => void;
    error: (message: string, title?: string) => void;
    warning?: (message: string, title?: string) => void;
    info?: (message: string, title?: string) => void;
  };
}

export function useOrderTrackingActions(deps: OrderTrackingActionDeps) {
  const {
    dataStore,
    signals,
    emitSignal,
    mutateRecord,
    deleteRecord,
    executeEntityFunction,
    toast,
  } = deps;
  const __apStateRef = useRef({ dataStore, signals });
  __apStateRef.current = { dataStore, signals };

  // --- Action Points for Order Lines (GridPanel) ---
  const handlePaneOrderLinesGridReorderSelectedToBasket = useCallback(async (payload?: Record<string, unknown>) => {
    // === PERLITE_ACTION_POINT: paneOrderLinesGrid_REORDER_SELECTED_TO_BASKET ===
    // === GENERATED FROM VISUAL ACTION DIAGRAM: OrderLine.Order Lines (REORDER_SELECTED_TO_BASKET) ===
// Do not edit directly. Modify model/logic/OrderLine/Order Lines.REORDER_SELECTED_TO_BASKET.logic.yaml
const __rt = createScreenActionContext({
          payload,
          stateRef: typeof __apStateRef !== 'undefined' ? __apStateRef : undefined,
          dataStore,
          signals,
          emitSignal,
          mutateRecord,
          deleteRecord,
          executeEntityFunction,
          defaultEntity: 'OrderLine',
        });
        const { __sharedCore, __apSignalsProxy, __queryDbRows, __invokeEntityFunction, ctx, context, promptValue, nextSequence } = __rt;
        const record = __rt.record as Record<string, any>;
        const data = __rt.data as Record<string, any>;
        const selectedRows = __rt.selectedRows as Record<string, any>[];
    return await (async (signals: Record<string, any>) => {
    const dto = typeof data !== 'undefined' ? data : {};
// Step: Resolve ticked OrderLine items from grid selection
const selectedLines = (Array.isArray(record.selectedRows) && record.selectedRows.length > 0) ? record.selectedRows : (Array.isArray(signals.selectedRows && signals.selectedRows.rows) ? signals.selectedRows.rows : []);
// Step: Count selected order lines
const selectedCount = Array.isArray(selectedLines) ? selectedLines.length : 0;
// Step: Require at least one ticked line
if (Number(selectedCount) <= Number(0)) {
  // Step: Reject empty selection
  { const __errMsg = String('Please tick at least one order line to add to your Branch Basket.'); if (typeof toast?.error === 'function') toast.error(__errMsg, 'Validation Error'); throw new Error(__errMsg); }
}
// Step: Calculate total units being added to basket
const totalAddedUnits = (selectedLines ?? []).reduce((__s: number, __it: any) => __s + Number(__it?.["quantity"] ?? 0), 0);
// Step: Smart-merge each selected OrderLine into active Branch Basket
for (const ordLine of (selectedLines ?? [])) {
  // Step: Check if SKU is already in active Branch Basket
  const existingBasketLine = await ctx.db.basketLine.findFirst({ where: { sku: ordLine.sku } });
  // Step: Resolve line quantity
  const addQty = Math.max(1, Number(ordLine.quantity || 1));
  // Step: Increment existing basket line or insert new line
  if (existingBasketLine) {
    // Step: Calculate merged quantity
    const mergedQty = Number(existingBasketLine.quantity || 0) + addQty;
    // Step: Recalculate line total
    const mergedTotal = Number((mergedQty * Number(existingBasketLine.unitPrice || ordLine.unitPrice || 0)).toFixed(2));
    // Step: Update existing BasketLine quantity
    const updatedBasketLine = await ctx.db.basketLine.update({
      where: { id: existingBasketLine.id },
      data: {
        quantity: mergedQty,
        lineTotal: mergedTotal
      }
    });
  } else {
    // Step: Resolve unit price
    const uPrice = Number(ordLine.unitPrice || 0);
    // Step: Calculate line total
    const newLineTotal = Number((addQty * uPrice).toFixed(2));
    // Step: Insert cloned BasketLine into Branch Basket
    const createdBasketLine = await ctx.db.basketLine.create({
      data: {
        sku: ordLine.sku,
        productName: ordLine.productName,
        category: ordLine.category,
        quantity: addQty,
        unitPrice: uPrice,
        lineTotal: newLineTotal,
        colleagueName: 'Branch Buyer',
        fulfilmentRoute: (ordLine.fulfilmentRoute || 'National Trade Hub'),
        storeBasketId: 'basket-0104-today',
        assortmentItemId: 'asrt-pm-fl-drl-01'
      }
    });
  }
}
// Step: Return reorder confirmation toast
return {
  success: true,
  message: ('Added ' + selectedCount + ' lines (' + totalAddedUnits + ' units) into Branch Basket')
};
    })(__apSignalsProxy);
    // === END_PERLITE_ACTION_POINT: paneOrderLinesGrid_REORDER_SELECTED_TO_BASKET ===
  }, []);

  return {
    handlePaneOrderLinesGridReorderSelectedToBasket,
  };
}
