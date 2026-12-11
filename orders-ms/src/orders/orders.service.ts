import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import {
  ClientProxy,
  RpcException,
} from '@nestjs/microservices';
import { ChangeOrderStatusDto } from './dto/change-order-status-dto.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrderPaginationDto } from './dto/order-pagination.dto.js';
import { firstValueFrom } from 'rxjs';
import { NATS_SERVICE } from '../config/service.js';
import { OrderWithProducts } from './interfaces/order-with-products.interface.js';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(NATS_SERVICE)
    private readonly client: ClientProxy,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    try {
      const productIds = createOrderDto.item.map((item) => item.productId);
      const products = await firstValueFrom(
        this.client.send<
          Array<{ id: number; name: string; price: number }>
        >({ cmd: 'validateProducts' }, productIds),
      );

      const productsById = new Map(
        products.map((product) => [product.id, product]),
      );
      const orderItems = createOrderDto.item.map((item) => {
        const product = productsById.get(item.productId);

        if (!product) {
          throw new RpcException({
            status: HttpStatus.BAD_REQUEST,
            message: `Product with ID ${item.productId} was not found`,
          });
        }

        return {
          productId: item.productId,
          quantity: item.quantity,
          price: product.price,
        };
      });

      const order = await this.prisma.order.create({
        data: {
          totalAmount: orderItems.reduce(
            (total, item) => total + item.price * item.quantity,
            0,
          ),
          totalItem: orderItems.reduce(
            (total, item) => total + item.quantity,
            0,
          ),
          tourDate: createOrderDto.tourDate
            ? new Date(createOrderDto.tourDate)
            : null,
          notes: createOrderDto.notes,
          customerEmail: createOrderDto.customerEmail,
          orderItems: {
            create: orderItems,
          },
        },
        include: { orderItems: true },
      });

      return {
        ...order,
        orderItems: order.orderItems.map((item) => {
          const product = productsById.get(Number(item.productId));

          if (!product) {
            throw new RpcException({
              status: HttpStatus.BAD_REQUEST,
              message: `Product with ID ${item.productId} was not found`,
            });
          }

          return { ...item, name: product.name };
        }),
      };
    } catch (error: any) {
      console.error('ERROR EN CREATE ORDER:', error);
      if (error instanceof RpcException) {
        throw error;
      }

      throw new RpcException({
        status: HttpStatus.BAD_REQUEST,
        message: error?.message || JSON.stringify(error),
      });
    }
  
  }
  async findAll(paginationDto: OrderPaginationDto) {
    const { page = 1, limit = 10, status } = paginationDto;
    const where = status ? { status } : undefined;

    const [totalOrders, orders] = await this.prisma.$transaction([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      data: orders,
      meta: {
        total: totalOrders,
        page,
        lastPage: Math.ceil(totalOrders / limit),
      },
    };
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });

    if (!order) {
      throw new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: `Order with ID ${id} not found`,
      });
    }

    return order;
  }

  async changeOrderStatus({ id, status }: ChangeOrderStatusDto) {
    await this.findOne(id);

    return this.prisma.order.update({
      where: { id },
      data: { status },
    });
  }

 async paidOrder(paidOrderDto: {
    orderId: string;
    stripePaymentId?: string;
    receiptUrl?: string;
  }) {
    await this.findOne(paidOrderDto.orderId);

    const updatedOrder = await this.prisma.order.update({
      where: { id: paidOrderDto.orderId },
      data: {
        status: 'PAID',
        paid: true,
        paidAt: new Date(),
        ...(paidOrderDto.stripePaymentId && {
          stripePaymentId: paidOrderDto.stripePaymentId,
        }),
      },
    });

    this.client.emit('order.paid', updatedOrder);

    return updatedOrder;
  }

  async createPaymentSession(
    order: Pick<OrderWithProducts, 'id' | 'orderItems'>,
  ) {
    const paymentSession = await firstValueFrom(
      this.client.send('create.payment.session',
        {
          orderId: order.id,
          currency: 'mxn',
          items: order.orderItems.map((item) => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
        },
      ),
    );

    return paymentSession;
  }
}