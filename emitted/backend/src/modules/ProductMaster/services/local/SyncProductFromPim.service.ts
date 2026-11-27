// === template: ExecuteAction ===
import { BadRequestException } from '@nestjs/common';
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
            // === GENERATED FROM VISUAL ACTION DIAGRAM: ProductMaster.SyncProductFromPim (EXECUTE) ===
            // Do not edit directly. Modify model/logic/ProductMaster/SyncProductFromPim.EXECUTE.logic.yaml
            const dto = typeof data !== 'undefined' ? data : {};
            const record = (typeof ctx !== 'undefined' && ((ctx as any)?.record || (ctx as any)?.id)) ? { ...((ctx as any)?.record || {}), id: (ctx as any)?.id ?? (ctx as any)?.record?.id ?? (typeof data !== 'undefined' ? (data as any)?.id : undefined) } : (typeof data !== 'undefined' && data ? data : {});
            let syncedProduct: any;
            // Step: Resolve incoming SKU
            const incomingSku = dto.sku || record.sku;
            // Step: Require non-empty SKU
            if (((!incomingSku && typeof incomingSku !== 'number' && typeof incomingSku !== 'boolean') || (Array.isArray(incomingSku) && incomingSku.length === 0))) {
              // Step: Reject payload without SKU
              throw new BadRequestException('ProductCatalogueSync requires a non-empty sku.');
            }
            // Step: Look up existing ProductMaster by SKU
            const existingProduct = await (ctx.db as PerliteDbClient).productMaster.findFirst({ where: { sku: incomingSku } });
            // Step: Update existing product or create new ProductMaster
            if (existingProduct) {
              // Step: Update ProductMaster fields from PIM payload
              syncedProduct = await (ctx.db as PerliteDbClient).productMaster.update({
                where: { id: existingProduct.id },
                data: {
                  name: dto.name || existingProduct.name,
                  brand: dto.brand || existingProduct.brand,
                  category: dto.category || existingProduct.category,
                  rrp: dto.rrp !== undefined ? Number(dto.rrp) : existingProduct.rrp,
                  price: dto.price !== undefined ? Number(dto.price) : existingProduct.price,
                  colour: dto.colour !== undefined ? dto.colour : existingProduct.colour,
                  materialOrType: dto.materialOrType !== undefined ? dto.materialOrType : existingProduct.materialOrType,
                  packSize: dto.packSize !== undefined ? dto.packSize : existingProduct.packSize,
                  uom: dto.uom || existingProduct.uom,
                  barcode: dto.barcode !== undefined ? dto.barcode : existingProduct.barcode,
                  regulatoryApproved: dto.regulatoryApproved !== undefined ? Boolean(dto.regulatoryApproved) : existingProduct.regulatoryApproved,
                  status: dto.status || existingProduct.status,
                  description: dto.description !== undefined ? dto.description : existingProduct.description,
                  imageUrl: dto.imageUrl !== undefined ? dto.imageUrl : existingProduct.imageUrl,
                  hoverImageUrl: dto.hoverImageUrl !== undefined ? dto.hoverImageUrl : existingProduct.hoverImageUrl,
                  requiresMatrixGrid: dto.requiresMatrixGrid !== undefined ? Boolean(dto.requiresMatrixGrid) : existingProduct.requiresMatrixGrid,
                  diamMin: dto.diamMin !== undefined ? Number(dto.diamMin) : existingProduct.diamMin,
                  diamMax: dto.diamMax !== undefined ? Number(dto.diamMax) : existingProduct.diamMax,
                  diamStep: dto.diamStep !== undefined ? Number(dto.diamStep) : existingProduct.diamStep,
                  lenMin: dto.lenMin !== undefined ? Number(dto.lenMin) : existingProduct.lenMin,
                  lenMax: dto.lenMax !== undefined ? Number(dto.lenMax) : existingProduct.lenMax,
                  lenStep: dto.lenStep !== undefined ? Number(dto.lenStep) : existingProduct.lenStep
                }
              });
            } else {
              // Step: Insert new ProductMaster from PIM payload
              syncedProduct = await (ctx.db as PerliteDbClient).productMaster.create({
                data: {
                  sku: incomingSku,
                  name: dto.name || incomingSku,
                  brand: dto.brand || 'ForgeLine',
                  category: dto.category || 'Power Tools',
                  rrp: dto.rrp !== undefined ? Number(dto.rrp) : 0,
                  price: dto.price !== undefined ? Number(dto.price) : 0,
                  colour: dto.colour || '',
                  materialOrType: dto.materialOrType || '',
                  packSize: dto.packSize || '1 Unit',
                  uom: dto.uom || 'EACH',
                  barcode: dto.barcode || '',
                  regulatoryApproved: dto.regulatoryApproved !== undefined ? Boolean(dto.regulatoryApproved) : true,
                  status: dto.status || 'In Stock',
                  description: dto.description || '',
                  imageUrl: dto.imageUrl || '',
                  hoverImageUrl: dto.hoverImageUrl || '',
                  requiresMatrixGrid: Boolean(dto.requiresMatrixGrid),
                  diamMin: dto.diamMin !== undefined ? Number(dto.diamMin) : null,
                  diamMax: dto.diamMax !== undefined ? Number(dto.diamMax) : null,
                  diamStep: dto.diamStep !== undefined ? Number(dto.diamStep) : null,
                  lenMin: dto.lenMin !== undefined ? Number(dto.lenMin) : null,
                  lenMax: dto.lenMax !== undefined ? Number(dto.lenMax) : null,
                  lenStep: dto.lenStep !== undefined ? Number(dto.lenStep) : null
                }
              });
            }
            // Step: Extract optional nested media array
            const incomingMedia = Array.isArray(dto.media) ? dto.media : [];
            // Step: Persist provided ProductMedia angles
            for (const mediaItem of (incomingMedia ?? [])) {
              // Step: Insert ProductMedia angle record
              const createdMedia = await (ctx.db as PerliteDbClient).productMedia.create({
                data: {
                  productId: syncedProduct.id,
                  imageUrl: mediaItem.imageUrl,
                  angleLabel: mediaItem.angleLabel || 'Studio View',
                  sortOrder: Number(mediaItem.sortOrder || 1),
                  isPrimary: Boolean(mediaItem.isPrimary)
                }
              });
            }
            // Step: Return PIM sync confirmation
            return {
              success: true,
              sku: incomingSku,
              productId: syncedProduct.id,
              message: ('Synced product ' + incomingSku + ' from ProductCatalogueSync')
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
