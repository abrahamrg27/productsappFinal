import { PartialType } from '@nestjs/mapped-types';
import { IsUUID } from 'class-validator';
import { CreateClientDto } from './create-clients.dto.js';

export class UpdateClientDto extends PartialType(CreateClientDto) {
  @IsUUID()
  id: string;
}