import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEmail,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import { orderItemDto } from "./order-item.dto.js";
import { Type } from "class-transformer";

export class CreateOrderDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => orderItemDto)
  item!: orderItemDto[];

  @IsOptional()
  @IsDateString()
  tourDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsEmail()
  customerEmail?: string;
}