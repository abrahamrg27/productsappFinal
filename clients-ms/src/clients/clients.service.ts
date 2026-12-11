import { HttpStatus, Injectable } from '@nestjs/common';
import { Client, RpcException } from '@nestjs/microservices';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateClientDto } from './dto/create-clients.dto.js';
import { UpdateClientDto } from './dto/update-clients.dto.js';

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}
  
  create(createClientDto: CreateClientDto) {
    return this.prisma.client.create({
      data: createClientDto,
    });
  }

  findAll() {
    return this.prisma.client.findMany();
  }

  async findOne(id: string) {
    const user = await this.prisma.client.findUnique({
      where: { id },
    });

    if (!user) {
      throw new RpcException({
        message: `User with id ${id} not found`,
        status: HttpStatus.NOT_FOUND,
      });
    }

    return Client;
  }

  async update(id: string, updateClientDto: UpdateClientDto) {
    const { id: _, ...data } = updateClientDto;
    await this.findOne(id);

    return this.prisma.client.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.client.delete({
      where: { id },
    });
  }
}