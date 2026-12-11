import { IsEmail, IsNumber, IsString, MinLength } from 'class-validator';
export class CreateClientDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  createdAt: Date;

  @IsString()
  updatedAt: Date;

  @IsString()
  address: string;

  @IsNumber()
    phone: number;
}   