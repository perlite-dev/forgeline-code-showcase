import { Module } from '@nestjs/common';
import { OrderController } from './Order.controller';


@Module({
  controllers: [OrderController],
  providers: [

  ],
})
export class OrderModule {}
