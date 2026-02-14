import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreatePurchaseRequestDto {
  @IsNumber()
  productId: number;

  @IsNumber()
  @Min(0.01)
  quantity: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsNumber()
  @IsOptional()
  requestedById: number;
}
