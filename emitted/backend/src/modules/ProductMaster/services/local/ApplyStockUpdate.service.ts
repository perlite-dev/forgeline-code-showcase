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
    entityName: 'ProductMaster',
    functionName: 'ExecuteAction',
    ctx,
    data: payload,
    isMutation: true
  });

  pipeline.logEntry();

  try {

        if (data && typeof data === 'object') {
      if (data.productMedias && !data.ProductMedia) data.ProductMedia = data.productMedias;
      if (data.assortmentItems && !data.AssortmentItem) data.AssortmentItem = data.assortmentItems;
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
            // === GENERATED FROM VISUAL ACTION DIAGRAM: ProductMaster.ApplyStockUpdate (EXECUTE) ===
            // Do not edit directly. Modify model/logic/ProductMaster/ApplyStockUpdate.EXECUTE.logic.yaml
            const dto = typeof data !== 'undefined' ? data : {};
            const record = (typeof ctx !== 'undefined' && ((ctx as any)?.record || (ctx as any)?.id)) ? { ...((ctx as any)?.record || {}), id: (ctx as any)?.id ?? (ctx as any)?.record?.id ?? (typeof data !== 'undefined' ? (data as any)?.id : undefined) } : (typeof data !== 'undefined' && data ? data : {});
            // Step: Resolve target SKU
            const targetSku = dto.sku || record.sku;
            // Step: Look up ProductMaster by SKU
            const product = await (ctx.db as PerliteDbClient).productMaster.findFirst({ where: { sku: targetSku } });
            // Step: Reject unknown SKU
            if (((!product && typeof product !== 'number' && typeof product !== 'boolean') || (Array.isArray(product) && product.length === 0))) {
              // Step: Reject unknown SKU in stock update
              throw new NotFoundException(('Product SKU not found for stock update: ' + targetSku));
            }
            // Step: Derive availability status from stockStatus or availableQty
            const resolvedStatus = dto.stockStatus ? String(dto.stockStatus) : (Number(dto.availableQty || 0) <= 0 ? 'Out of Stock' : (Number(dto.availableQty || 0) <= 5 ? 'Low Stock' : 'In Stock'));
            // Step: Update ProductMaster availability status
            const updatedProduct = await (ctx.db as PerliteDbClient).productMaster.update({
              where: { id: product.id },
              data: {
                status: resolvedStatus
              }
            });
            // Step: Look up linked AssortmentItem records
            const assortmentRows = await (ctx.db as PerliteDbClient).assortmentItem.findMany({ where: { productId: product.id } });
            // Step: Sync availability status on AssortmentItem rows
            for (const assortRow of (assortmentRows ?? [])) {
              // Step: Update AssortmentItem availability
              const updatedAssort = await (ctx.db as PerliteDbClient).assortmentItem.update({
                where: { id: assortRow.id },
                data: {
                  isOrderable: resolvedStatus !== 'Out of Stock'
                }
              });
            }
            // Step: Return stock update confirmation
            return {
              success: true,
              sku: targetSku,
              status: resolvedStatus,
              message: ('Stock updated for ' + targetSku + ' -> ' + resolvedStatus)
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
