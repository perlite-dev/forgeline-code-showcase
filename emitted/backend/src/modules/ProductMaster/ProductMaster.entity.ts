import { IsOptional, IsNotEmpty, IsString, IsNumber, IsBoolean, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class ProductMaster {
  createdAt: Date;
  updatedAt: Date;
  barcode: string;
  brand: string;
  category: string;
  categoryId: string;
  colour: string;
  compatibilityTags: unknown;
  lenMax: number;
  lenMin: number;
  lenStep: number;
  description: string;
  hoverImageUrl: string;
  id: string;
  imageUrl: string;
  kitTemplateId: string;
  materialOrType: string;
  name: string;
  packSize: string;
  price: number;
  productMode: string;
  regulatoryApproved: boolean;
  requiresMatrixGrid: boolean;
  rrp: number;
  sku: string;
  diamMax: number;
  diamMin: number;
  diamStep: number;
  status: string;
  unitCost: number;
  uom: string;
  variantValues: unknown;
}

export class CreateProductMasterDto {
  @IsOptional()
  @IsString()
  barcode?: string;
  @IsNotEmpty()
  @IsString()
  brand: string;
  @IsNotEmpty()
  @IsString()
  category: string;
  @IsOptional()
  @IsString()
  categoryId?: string;
  @IsOptional()
  @IsString()
  colour?: string;
  @IsOptional()
  compatibilityTags?: unknown;
  @IsOptional()
  @IsNumber()
  lenMax?: number;
  @IsOptional()
  @IsNumber()
  lenMin?: number;
  @IsOptional()
  @IsNumber()
  lenStep?: number;
  @IsOptional()
  @IsString()
  description?: string;
  @IsOptional()
  @IsString()
  hoverImageUrl?: string;
  @IsOptional()
  @IsString()
  imageUrl?: string;
  @IsOptional()
  @IsString()
  kitTemplateId?: string;
  @IsOptional()
  @IsString()
  materialOrType?: string;
  @IsNotEmpty()
  @IsString()
  name: string;
  @IsOptional()
  @IsString()
  packSize?: string;
  @IsOptional()
  @IsNumber()
  price?: number;
  @IsOptional()
  @IsString()
  productMode?: string;
  @IsOptional()
  @IsBoolean()
  regulatoryApproved?: boolean;
  @IsOptional()
  @IsBoolean()
  requiresMatrixGrid?: boolean;
  @IsOptional()
  @IsNumber()
  rrp?: number;
  @IsNotEmpty()
  @IsString()
  sku: string;
  @IsOptional()
  @IsNumber()
  diamMax?: number;
  @IsOptional()
  @IsNumber()
  diamMin?: number;
  @IsOptional()
  @IsNumber()
  diamStep?: number;
  @IsOptional()
  @IsString()
  status?: string;
  @IsOptional()
  @IsNumber()
  unitCost?: number;
  @IsOptional()
  @IsString()
  uom?: string;
  @IsOptional()
  variantValues?: unknown;
  @Type(() => Object)
  @IsOptional()
  @IsArray()
  productMedia?: Record<string, unknown>[];
  @Type(() => Object)
  @IsOptional()
  @IsArray()
  assortmentItem?: Record<string, unknown>[];
}

export class UpdateProductMasterDto {
  @IsOptional()
  @IsString()
  barcode?: string;
  @IsOptional()
  @IsString()
  brand?: string;
  @IsOptional()
  @IsString()
  category?: string;
  @IsOptional()
  @IsString()
  categoryId?: string;
  @IsOptional()
  @IsString()
  colour?: string;
  @IsOptional()
  compatibilityTags?: unknown;
  @IsOptional()
  @IsNumber()
  lenMax?: number;
  @IsOptional()
  @IsNumber()
  lenMin?: number;
  @IsOptional()
  @IsNumber()
  lenStep?: number;
  @IsOptional()
  @IsString()
  description?: string;
  @IsOptional()
  @IsString()
  hoverImageUrl?: string;
  @IsOptional()
  @IsString()
  imageUrl?: string;
  @IsOptional()
  @IsString()
  kitTemplateId?: string;
  @IsOptional()
  @IsString()
  materialOrType?: string;
  @IsOptional()
  @IsString()
  name?: string;
  @IsOptional()
  @IsString()
  packSize?: string;
  @IsOptional()
  @IsNumber()
  price?: number;
  @IsOptional()
  @IsString()
  productMode?: string;
  @IsOptional()
  @IsBoolean()
  regulatoryApproved?: boolean;
  @IsOptional()
  @IsBoolean()
  requiresMatrixGrid?: boolean;
  @IsOptional()
  @IsNumber()
  rrp?: number;
  @IsOptional()
  @IsString()
  sku?: string;
  @IsOptional()
  @IsNumber()
  diamMax?: number;
  @IsOptional()
  @IsNumber()
  diamMin?: number;
  @IsOptional()
  @IsNumber()
  diamStep?: number;
  @IsOptional()
  @IsString()
  status?: string;
  @IsOptional()
  @IsNumber()
  unitCost?: number;
  @IsOptional()
  @IsString()
  uom?: string;
  @IsOptional()
  variantValues?: unknown;
  @Type(() => Object)
  @IsOptional()
  @IsArray()
  productMedia?: Record<string, unknown>[];
  @Type(() => Object)
  @IsOptional()
  @IsArray()
  assortmentItem?: Record<string, unknown>[];
}
