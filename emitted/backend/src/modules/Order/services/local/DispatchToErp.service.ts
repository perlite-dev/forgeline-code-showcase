import * as __importedSharedCore from '../../../../system/logic/actionLogicSharedCore';
// === template: ExecuteAction ===
import { NotFoundException } from '@nestjs/common';
import { createPipeline, PerliteContext, PerliteDbClient } from '../../../../system/pipeline/perlite-pipeline';

type Context = PerliteContext;



/**
 * GENERATED TEMPLATE: Do not modify structure.
 * Use PERLITE_ACTION_POINT to inject business logic.
 */
export async function ExecuteAction(actionName: string, payload: Record<string, unknown>, ctx: Context) {
  const data = payload;
  const pipeline = createPipeline({
    entityName: 'Order',
    functionName: 'ExecuteAction',
    ctx,
    data: payload,
    isMutation: true
  });

  pipeline.logEntry();

  try {

        if (data && typeof data === 'object') {
      if (data.orderLines && !data.OrderLine) data.OrderLine = data.orderLines;
      if (data.OrderLine && !data.lines) data.lines = data.OrderLine;
      if (data.lines && !data.OrderLine) data.OrderLine = data.lines;
      if (data.lines && !data.orderLines) data.orderLines = data.lines;
    }
    // === ZONE 1: PRE-TRANSACTION (Init, Auth, Validation) ===
    await pipeline.executeActionPoint('ON_REQUEST_INIT', async (scope) => {
      // === PERLITE_ACTION_POINT: ON_REQUEST_INIT ===
      // === END_PERLITE_ACTION_POINT: ON_REQUEST_INIT ===
    });

    await pipeline.executeActionPoint('ON_AUTHORIZE', async (scope) => {
      // === PERLITE_ACTION_POINT: ON_AUTHORIZE ===
      // === END_PERLITE_ACTION_POINT: ON_AUTHORIZE ===
    });

    await pipeline.executeActionPoint('PRE_VALIDATE', async (scope) => {
      // === PERLITE_ACTION_POINT: PRE_VALIDATE ===
      // === END_PERLITE_ACTION_POINT: PRE_VALIDATE ===
    });

    // === ZONE 2: IN-TRANSACTION (Atomic DB Persistence & Business Execution) ===
    const result = await pipeline.executeTransaction(async (txScope) => {
      const prevDb = ctx.db;
      ctx.db = txScope.db;
      try {
        let executionResult: unknown = { success: true, action: actionName };

        const execOut: unknown = await pipeline.executeActionPoint('EXECUTE', async (scope) => {
          // === PERLITE_ACTION_POINT: EXECUTE ===
            // === GENERATED FROM VISUAL ACTION DIAGRAM: Order.DispatchToErp (EXECUTE) ===
            // Do not edit directly. Modify model/logic/Order/DispatchToErp.EXECUTE.logic.yaml
            const dto = typeof data !== 'undefined' ? data : {};
            const fn: Record<string, any> = {};
            const __sharedCore = ((Object as unknown as Record<string, unknown>).__perliteActionLogicSharedCore as typeof __importedSharedCore | undefined) ?? __importedSharedCore;
            const record = (typeof ctx !== 'undefined' && ((ctx as any)?.record || (ctx as any)?.id)) ? { ...((ctx as any)?.record || {}), id: (ctx as any)?.id ?? (ctx as any)?.record?.id ?? (typeof data !== 'undefined' ? (data as any)?.id : undefined) } : (typeof data !== 'undefined' && data ? data : {});
            // Step: Resolve Order identifier
            const targetOrderId = dto.id || dto.orderId || record.id;
            // Step: Load Order header
            const orderRecord = await (ctx.db as PerliteDbClient).order.findFirst({ where: { id: targetOrderId } });
            __sharedCore.bindQueryResultToScope({ fn }, "Order", "orderRecord", orderRecord);
            const order = orderRecord;
            // Step: Verify Order exists
            if (((!orderRecord && typeof orderRecord !== 'number' && typeof orderRecord !== 'boolean') || (Array.isArray(orderRecord) && orderRecord.length === 0))) {
              // Step: Reject unknown order dispatch
              throw new NotFoundException(('Order not found for ERP dispatch: ' + targetOrderId));
            }
            // Step: Load all OrderLine items for this order
            const orderLines = await (ctx.db as PerliteDbClient).orderLine.findMany({ where: { orderId: orderRecord.id } });
            // Step: Emit StoreOrderOutbound event to ERP
            if (typeof ctx !== 'undefined' && typeof ctx?.eventBus?.publish === 'function') { await ctx.eventBus.publish('signal.StoreOrderOutbound', { signal: 'StoreOrderOutbound', payload: { orderNumber: orderRecord.orderNumber, erpReference: orderRecord.erpReference, storeNumber: orderRecord.storeNumber, orderStatus: orderRecord.orderStatus, totalLines: orderRecord.totalLines, totalUnits: orderRecord.totalUnits, placedBy: orderRecord.placedBy, approvedBy: orderRecord.approvedBy, submittedAt: orderRecord.submittedAt, lines: orderLines } }); }
            // Step: Return ERP dispatch confirmation
            return {
              success: true,
              interfaceName: 'StoreOrderOutbound',
              orderNumber: orderRecord.orderNumber,
              erpReference: orderRecord.erpReference,
              message: ('Dispatched ' + orderRecord.orderNumber + ' to ERP via StoreOrderOutbound event')
            };
          // === END_PERLITE_ACTION_POINT: EXECUTE ===
        }, txScope.db);
        if (execOut !== undefined) {
          executionResult = execOut;
        }

        await pipeline.executeActionPoint('POST_EXECUTE', async (scope) => {
          // === PERLITE_ACTION_POINT: POST_EXECUTE ===
          // === END_PERLITE_ACTION_POINT: POST_EXECUTE ===
        }, txScope.db);

        return executionResult;
      } finally {
        ctx.db = prevDb;
      }
    });

    // === ZONE 3: POST-COMMIT (Side Effects & Domain Events) ===
    pipeline.result = result;

    await pipeline.executeActionPoint('AFTER_COMMIT', async (scope) => {
      // === PERLITE_ACTION_POINT: AFTER_COMMIT ===
      // === END_PERLITE_ACTION_POINT: AFTER_COMMIT ===
    });

    await pipeline.executeActionPoint('ON_SUCCESS', async (scope) => {
      // === PERLITE_ACTION_POINT: ON_SUCCESS ===
      // === END_PERLITE_ACTION_POINT: ON_SUCCESS ===
    });

    pipeline.logExit();
    return result;
  } catch (error) {
    await pipeline.executeFailureHook('ON_FAILURE', async (scope) => {
      // === PERLITE_ACTION_POINT: ON_FAILURE ===
      // === END_PERLITE_ACTION_POINT: ON_FAILURE ===
    }, error);
    throw error;
  }
}
