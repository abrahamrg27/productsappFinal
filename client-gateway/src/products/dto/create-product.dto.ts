import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateProductDto {
  @IsString()
  public name!: string;

  @IsNumber({
    maxDecimalPlaces: 3,
  })
  @Min(0)
  @Type(() => Number)
  public price!: number;

  @IsString()
  @IsOptional()
  public description?: string;

  @IsString()
  @IsOptional()
  public location?: string;

  @IsString()
  @IsOptional()
  public duration?: string;

  @IsString()
  @IsOptional()
  public imageUrl?: string;
}