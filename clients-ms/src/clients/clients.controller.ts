import { Controller, ParseUUIDPipe } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreateClientDto } from './dto/create-clients.dto.js';
import { UpdateClientDto } from './dto/update-clients.dto.js';
import { ClientsService } from './clients.service.js';

@Controller()
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @MessagePattern({ cmd: 'createUser' })
  create(@Payload() createClientDto: CreateClientDto) {
    return this.clientsService.create(createClientDto);
  }

  @MessagePattern({ cmd: 'findAllUsers' })
  findAll() {
    return this.clientsService.findAll();
  }

  @MessagePattern({ cmd: 'findOneUser' })
  findOne(@Payload('id', ParseUUIDPipe) id: string) {
    return this.clientsService.findOne(id);
  }

  @MessagePattern({ cmd: 'updateUser' })
  update(@Payload() updateClientDto: UpdateClientDto) {
    return this.clientsService.update(updateClientDto.id, updateClientDto);
  }

  @MessagePattern({ cmd: 'removeUser' })
  remove(@Payload('id', ParseUUIDPipe) id: string) {
    return this.clientsService.remove(id);
  }
}