import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { Logger, ValidationPipe } from '@nestjs/common';
import { Env } from './config/envs.js';
import {
  MicroserviceOptions,
  RpcException,
  Transport,
} from '@nestjs/microservices';

async function bootstrap() {
  const logger = new Logger('Order MS Main');

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.NATS,
      options: {
        servers: Env.natsServers,
      },
    },
  );

  app.enableShutdownHooks();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => {
        const messages = errors.flatMap((err) =>
          err.constraints
            ? Object.values(err.constraints)
            : err.children?.flatMap((child) =>
                Object.values(child.constraints ?? {}),
              ) ?? [],
        );
        return new RpcException({
          status: 400,
          message: messages,
        });
      },
    }),
  );

  await app.listen();
  logger.log(`Orders microservice running on NATS: ${Env.natsServers}`);
}

await bootstrap();