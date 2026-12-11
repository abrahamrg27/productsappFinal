import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { Env } from './config/envs.js';
import { Logger, ValidationPipe } from '@nestjs/common';
import { RpcCustomExceptionFilter } from './common/exceptions/rpc-exception.filter.js';

async function bootstrap() {
  const logger = new Logger('Main-gateway');
  const app = await NestFactory.create(AppModule);

  app.enableCors();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new RpcCustomExceptionFilter());
  await app.listen(Env.PORT);
  logger.log(`Gateway running on port ${Env.PORT}`);
}
await bootstrap();