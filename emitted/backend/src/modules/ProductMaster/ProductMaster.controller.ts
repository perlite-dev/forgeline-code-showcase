import { Controller, Get, Post, Put, Delete, Body, Param, Query, Req, UseGuards, Logger, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { EventBusService } from '../../system/event-bus.service';
import { CryptoService } from '../../system/crypto.service';
import { ViewsService } from '../../system/views/views.service';
import { JwtAuthGuard } from '../../system/auth/jwt-auth.guard';
import { PermissionsGuard } from '../../system/auth/permissions.guard';
import { RequirePermission } from '../../system/auth/auth.decorators';
import { AuthenticatedRequest } from '../../system/auth/auth.types';
import { BaseEntityController, PaginatedResponse, AggregateBucket, EntityActionModule } from '../../system/controller/base-entity-controller';
import { CreateProductMasterDto, UpdateProductMasterDto } from './ProductMaster.entity';


import * as SyncProductFromPimServiceModule from './services/local/SyncProductFromPim.service';
import * as ApplyStockUpdateServiceModule from './services/local/ApplyStockUpdate.service';

@Controller('productMaster')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ProductMasterController extends BaseEntityController {
  protected readonly logger = new Logger(ProductMasterController.name);
  protected readonly entityName = 'ProductMaster';
  protected override readonly viewInclude: Record<string, boolean> = { productCategory: true, kitTemplate: true };

  constructor(
    prisma: PrismaService,
    eventBus: EventBusService,
    crypto: CryptoService,
    @Optional() viewsService?: ViewsService
  ) {
    super(prisma, eventBus, crypto, viewsService);
  }


  @Get()
  @RequirePermission('ProductMaster.read')
  async findAll(
    @Req() req: AuthenticatedRequest,
    @Query('cursor') cursor?: string,
    @Query('take') take?: string,
    @Query('skip') skip?: string,
    @Query('page') page?: string,
    @Query() query?: Record<string, unknown>
  ): Promise<PaginatedResponse<Record<string, unknown>>> {
    try {
      void req;
      void query;
      const rawTake = parseInt(take || '50', 10);
      const limit = Number.isFinite(rawTake) ? Math.min(Math.max(rawTake, 1), 100) : 50;
      const queryOptions: Record<string, unknown> = {};
      const where: Record<string, unknown> = {};
      

      
      

      if (cursor) {
        queryOptions.take = limit;
        queryOptions.skip = 1;
        queryOptions.cursor = { id: cursor };
      } else if (page || skip) {
        const rawPage = parseInt(page || '1', 10);
        const pageNum = Number.isFinite(rawPage) ? Math.max(rawPage, 1) : 1;
        const rawSkip = skip ? parseInt(skip, 10) : (pageNum - 1) * limit;
        queryOptions.skip = Number.isFinite(rawSkip) ? Math.max(rawSkip, 0) : 0;
        queryOptions.take = limit;
      } else {
        queryOptions.take = limit;
      }

      queryOptions.orderBy = { id: 'desc' };
      queryOptions.where = where;

      const records = await this.getModelDelegate(this.getReadDb(false), 'productMaster').findMany(queryOptions);
      const rawItems = Array.isArray(records) ? records : [];
      const items = await Promise.all(rawItems.map(r => this.decryptRecord(r)));
      const nextCursor = items.length === limit ? String(items[items.length - 1]?.id ?? '') || null : null;

      

      return {
        items: items,
        nextCursor,
        hasMore: Boolean(nextCursor)
      };
    } catch (e: unknown) {
      if (this.isForbiddenError(e)) throw e;
      return { items: [], nextCursor: null, hasMore: false };
    }
  }

  @Get('views/:viewName')
  @RequirePermission('ProductMaster.read')
  async findView(
    @Req() req: AuthenticatedRequest,
    @Param('viewName') _viewName: string,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
    @Query() query?: Record<string, string>
  ): Promise<PaginatedResponse<Record<string, unknown>> | Record<string, unknown>[] | unknown> {
    const rawLimit = parseInt(limit || '500', 10);
    const take = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 2000) : 500;
    if (this.viewsService?.hasView(_viewName)) {
      return await this.viewsService.queryView(_viewName, {
        tenantId: req.user?.tenantId,
        limit: take,
        cursor,
        filters: query,
        user: req.user,
      });
    }
    try {
      const allowedFields = new Set<string>(['id', 'tenantId', 'createdAt', 'updatedAt', 'barcode', 'brand', 'category', 'categoryId', 'colour', 'compatibilityTags', 'lenMax', 'lenMin', 'lenStep', 'description', 'hoverImageUrl', 'imageUrl', 'kitTemplateId', 'materialOrType', 'name', 'packSize', 'price', 'productMode', 'regulatoryApproved', 'requiresMatrixGrid', 'rrp', 'sku', 'diamMax', 'diamMin', 'diamStep', 'status', 'unitCost', 'uom', 'variantValues']);
      const where: Record<string, unknown> = {};
      if (query && typeof query === 'object') {
        const reservedParams = new Set(['limit', 'cursor', 'viewName', 'page', 'sort', 'tenantId']);
        for (const [k, v] of Object.entries(query)) {
          if (
            typeof v === 'string' &&
            v !== '' &&
            !reservedParams.has(k) &&
            k !== 'deletedAt' &&
            allowedFields.has(k)
          ) {
            Reflect.set(where, k, v);
          }
        }
      }
      
      const queryOptions: Record<string, unknown> = {
        where,
        ...(cursor ? { take: take + 1, cursor: { id: cursor }, skip: 1 } : { take }),
      };
      const records = await this.getModelDelegate(this.getReadDb(false), 'productMaster').findMany({ ...queryOptions, include: {
          productCategory: true,
          kitTemplate: true,
        } });
      const rawItems = Array.isArray(records) ? records : [];
      const decryptedRecords = await Promise.all(rawItems.map(r => this.decryptRecord(r)));
      const result = decryptedRecords.map((r) => this.flattenRelationRecord(r));
      
      const sanitizedResult = result;
      if (cursor) {
        const hasMore = sanitizedResult.length > take;
        const items = hasMore ? sanitizedResult.slice(0, take) : sanitizedResult;
        const nextCursor = hasMore ? String(items[items.length - 1]?.id ?? '') || null : null;
        return { items, nextCursor, hasMore };
      }
      return sanitizedResult;
    } catch (e: unknown) {
      if (this.isForbiddenError(e)) throw e;
      return cursor ? { items: [], nextCursor: null, hasMore: false } : [];
    }
  }

  @Get('views/:viewName/:id')
  @RequirePermission('ProductMaster.read')
  async findOneView(
    @Req() req: AuthenticatedRequest,
    @Param('viewName') _viewName: string,
    @Param('id') id: string
  ): Promise<Record<string, unknown> | null> {
    try {
      const whereClause: Record<string, unknown> = { id };
      
      
      const record = await this.getModelDelegate(this.getReadDb(false), 'productMaster').findFirst({ where: whereClause, include: {
          productCategory: true,
          kitTemplate: true,
        } });
      if (!record) return null;
      const decrypted = await this.decryptRecord(record);
      const item = this.flattenRelationRecord(decrypted);
      
      return item;
    } catch {
      const fallbackWhere: Record<string, unknown> = { id };
      
      
      const fallback = await this.getModelDelegate(this.getReadDb(false), 'productMaster').findFirst({ where: fallbackWhere });
      return await this.decryptRecord(fallback);
    }
  }

  @Get('analytics/aggregate')
  @RequirePermission('ProductMaster.read')
  async aggregate(
    @Req() req: AuthenticatedRequest,
    @Query('groupBy') groupBy?: string,
    @Query('metric') metric?: string,
    @Query('agg') agg?: string,
    @Query() query?: Record<string, string>
  ): Promise<AggregateBucket[]> {
    try {
      void query;
      const allowedFields = new Set<string>(['id', 'tenantId', 'createdAt', 'updatedAt', 'barcode', 'brand', 'category', 'categoryId', 'colour', 'compatibilityTags', 'lenMax', 'lenMin', 'lenStep', 'description', 'hoverImageUrl', 'imageUrl', 'kitTemplateId', 'materialOrType', 'name', 'packSize', 'price', 'productMode', 'regulatoryApproved', 'requiresMatrixGrid', 'rrp', 'sku', 'diamMax', 'diamMin', 'diamStep', 'status', 'unitCost', 'uom', 'variantValues']);
      const where: Record<string, unknown> = {};
      
      
      const groupField = groupBy && allowedFields.has(groupBy) ? groupBy : 'status';
      const safeMetric = metric && allowedFields.has(metric) ? metric : undefined;
      const operation = agg || 'count';
      const validAgg = ['count', 'sum', 'avg', 'min', 'max'].includes(operation) ? operation : 'count';
      const aggQuery: Record<string, unknown> = { where, by: [groupField] };
      if (validAgg !== 'count' && safeMetric) {
        Reflect.set(aggQuery, '_' + validAgg, { [safeMetric]: true });
      } else {
        aggQuery._count = { _all: true };
      }
      const groups = await this.getModelDelegate(this.getReadDb(), 'productMaster').groupBy(aggQuery);
      if (!Array.isArray(groups)) return [];
      
      return groups.map((g) => {
        const countObj = g._count as Record<string, unknown> | undefined;
        const aggObj = safeMetric ? (Reflect.get(g, '_' + validAgg) as Record<string, unknown> | undefined) : undefined;
        const value = validAgg === 'count' ? Number(countObj?._all ?? countObj?.[groupField] ?? 0) : (safeMetric && aggObj ? Number(aggObj[safeMetric] ?? 0) : 0);
        return { category: String(g[groupField] ?? 'Unassigned'), value, count: Number(countObj?._all ?? 1) };
      });
    } catch (e: unknown) {
      if (this.isForbiddenError(e)) throw e;
      return [];
    }
  }

  @Get(':id')
  @RequirePermission('ProductMaster.read')
  async findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string
  ): Promise<Record<string, unknown> | null> {
    try {
      const whereClause: Record<string, unknown> = { id };
      
      
      const record = await this.getModelDelegate(this.getReadDb(false), 'productMaster').findFirst({ where: whereClause });
      if (!record) return null;
      
      return await this.decryptRecord(record);
    } catch {
      return null;
    }
  }

  @Post()
  @RequirePermission('ProductMaster.create')
  async create(
    @Req() req: AuthenticatedRequest,
    @Body() data: CreateProductMasterDto
  ): Promise<Record<string, unknown>> {
    const cleanData = this.transformBody(data);
    const result = await (async (): Promise<Record<string, unknown>> => {
      return await this.getModelDelegate(this.prisma, 'productMaster').create({ data: cleanData });
    })();
    
    await this.viewsService?.notifyEntityMutated('ProductMaster');
    return await this.decryptRecord(result);
  }

  @Put(':id')
  @RequirePermission('ProductMaster.update')
  async update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() data: UpdateProductMasterDto
  ): Promise<Record<string, unknown> | null> {
    const cleanData = this.transformBody(data);
    const result = await (async (): Promise<Record<string, unknown> | null> => {
      return await this.getModelDelegate(this.prisma, 'productMaster').update({ where: { id }, data: cleanData });
    })();
    
    await this.viewsService?.notifyEntityMutated('ProductMaster');
    return await this.decryptRecord(result);
  }

  @Delete(':id')
  @RequirePermission('ProductMaster.delete')
  async remove(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string
  ): Promise<unknown> {
    const result = await (async (): Promise<unknown> => {
      return await this.getModelDelegate(this.prisma, 'productMaster').delete({ where: { id } });
    })();
    
    await this.viewsService?.notifyEntityMutated('ProductMaster');
    return result;
  }

  private async executeEntityAction(
    actionName: string,
    mod: EntityActionModule,
    req: AuthenticatedRequest,
    body: unknown,
    id?: string
  ): Promise<unknown> {
    const isItem = id !== undefined;
    let record: Record<string, unknown> | undefined = undefined;
    if (isItem) {
      const whereClause: Record<string, unknown> = { id };
      
      const found = await this.getModelDelegate(this.prisma, 'productMaster').findFirst({ where: whereClause });
      if (!found) return { success: false, message: 'ProductMaster not found' };
      record = found;
    }
    return this.dispatchEntityAction({
      actionName,
      mod,
      req,
      body,
      id,
      record,
      
    });
  }

  @Post(['actions/syncproductfrompim', 'actions/SyncProductFromPim'])
  @RequirePermission('ProductMaster.SyncProductFromPim')
  async executeCollectionSyncProductFromPim(@Req() req: AuthenticatedRequest, @Body() body: Record<string, unknown>): Promise<unknown> {
    return this.executeEntityAction('SyncProductFromPim', SyncProductFromPimServiceModule, req, body);
  }

  @Post([':id/syncproductfrompim', ':id/SyncProductFromPim', ':id/actions/syncproductfrompim', ':id/actions/SyncProductFromPim'])
  @RequirePermission('ProductMaster.SyncProductFromPim')
  async executeItemSyncProductFromPim(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: Record<string, unknown>): Promise<unknown> {
    return this.executeEntityAction('SyncProductFromPim', SyncProductFromPimServiceModule, req, body, id);
  }

  @Post(['actions/applystockupdate', 'actions/ApplyStockUpdate'])
  @RequirePermission('ProductMaster.ApplyStockUpdate')
  async executeCollectionApplyStockUpdate(@Req() req: AuthenticatedRequest, @Body() body: Record<string, unknown>): Promise<unknown> {
    return this.executeEntityAction('ApplyStockUpdate', ApplyStockUpdateServiceModule, req, body);
  }

  @Post([':id/applystockupdate', ':id/ApplyStockUpdate', ':id/actions/applystockupdate', ':id/actions/ApplyStockUpdate'])
  @RequirePermission('ProductMaster.ApplyStockUpdate')
  async executeItemApplyStockUpdate(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() body: Record<string, unknown>): Promise<unknown> {
    return this.executeEntityAction('ApplyStockUpdate', ApplyStockUpdateServiceModule, req, body, id);
  }
}
