import { IsOptional, IsNotEmpty, IsString, IsNumber, IsDate, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class Order {
  createdAt: Date;
  updatedAt: Date;
  approvedBy: string;
  id: string;
  erpReference: string;
  orderNumber: string;
  orderStatus: string;
  orderTotal: number;
  placedBy: string;
  storeNumber: string;
  submittedAt: Date;
  totalLines: number;
  totalUnits: number;
  storeId: string;
}

export class CreateOrderDto {
  @IsOptional()
  @IsString()
  approvedBy?: string;
  @IsOptional()
  @IsString()
  erpReference?: string;
  @IsNotEmpty()
  @IsString()
  orderNumber: string;
  @IsOptional()
  @IsString()
  orderStatus?: string;
  @IsOptional()
  @IsNumber()
  orderTotal?: number;
  @IsNotEmpty()
  @IsString()
  placedBy: string;
  @IsNotEmpty()
  @IsString()
  storeNumber: string;
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  submittedAt?: Date;
  @IsOptional()
  @IsNumber()
  totalLines?: number;
  @IsOptional()
  @IsNumber()
  totalUnits?: number;
  @IsNotEmpty()
  @IsString()
  storeId: string;
  @Type(() => Object)
  @IsOptional()
  @IsArray()
  orderLine?: Record<string, unknown>[];
}

export class UpdateOrderDto {
  @IsOptional()
  @IsString()
  approvedBy?: string;
  @IsOptional()
  @IsString()
  erpReference?: string;
  @IsOptional()
  @IsString()
  orderNumber?: string;
  @IsOptional()
  @IsString()
  orderStatus?: string;
  @IsOptional()
  @IsNumber()
  orderTotal?: number;
  @IsOptional()
  @IsString()
  placedBy?: string;
  @IsOptional()
  @IsString()
  storeNumber?: string;
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  submittedAt?: Date;
  @IsOptional()
  @IsNumber()
  totalLines?: number;
  @IsOptional()
  @IsNumber()
  totalUnits?: number;
  @IsOptional()
  @IsString()
  storeId?: string;
  @Type(() => Object)
  @IsOptional()
  @IsArray()
  orderLine?: Record<string, unknown>[];
}
