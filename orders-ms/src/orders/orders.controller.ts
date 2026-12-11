import { Controller, ParseUUIDPipe } from '@nestjs/common';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { OrdersService } from './orders.service.js';
import { ChangeOrderStatusDto } from './dto/change-order-status-dto.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrderPaginationDto } from './dto/order-pagination.dto.js';
import { PaidOrderDto } from './dto/paid-order.dto.js';

@Controller()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

 @MessagePattern('createOrder')
  async create(@Payload() createOrderDto: CreateOrderDto) {
    console.log('---> [1] Llegó a orders-ms');
    const order = await this.ordersService.create(createOrderDto);
    console.log('---> [2] Orden creada en BD:', order.id);
    const paymentSession = await this.ordersService.createPaymentSession(order);
    console.log('---> [3] Sesión de Stripe creada');
    return {
      order,
      paymentSession,
    };
  }

  @MessagePattern('findAllOrders')
  findAll(@Payload() orderPaginationDto: OrderPaginationDto) {
    return this.ordersService.findAll(orderPaginationDto);
  }

  @MessagePattern('findOneOrder')
  findOne(@Payload('id', ParseUUIDPipe) id: string) {
    return this.ordersService.findOne(id);
  }

  @MessagePattern('changeOrderStatus')
  changeOrderStatus(@Payload() changeOrderStatusDto: ChangeOrderStatusDto) {
    return this.ordersService.changeOrderStatus(changeOrderStatusDto);
  }

  @EventPattern('payment.succeeded')
paidOrder(@Payload() paidOrderDto: PaidOrderDto) {
  return this.ordersService.paidOrder(paidOrderDto);
}
}