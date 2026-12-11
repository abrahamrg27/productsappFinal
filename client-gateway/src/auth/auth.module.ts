import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { NatsModule } from '../transports/nats.module.js';

@Module({
  controllers: [AuthController],
  imports: [NatsModule],
})
export class AuthModule {}