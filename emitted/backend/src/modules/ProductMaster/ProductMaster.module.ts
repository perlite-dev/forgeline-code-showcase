import { Module } from '@nestjs/common';
import { ProductMasterController } from './ProductMaster.controller';
import { OnProductCatalogueSyncListener } from './listeners/OnProductCatalogueSyncListener';
import { OnStockLevelUpdateListener } from './listeners/OnStockLevelUpdateListener';

@Module({
  controllers: [ProductMasterController],
  providers: [
    OnProductCatalogueSyncListener,
    OnStockLevelUpdateListener,
  ],
})
export class ProductMasterModule {}
