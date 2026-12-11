import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { NATS_SERVICE } from '../config/service.js';
import { Env } from '../config/envs.js';


@Module({
  imports: [
    ClientsModule.register([
      {
        name: NATS_SERVICE,
        transport: Transport.NATS,
        options: {
          servers: Env.natsServers,
        },
      },
    ]),
    ],
    exports:[
   ClientsModule.register([
      {
        name: NATS_SERVICE,
        transport: Transport.NATS,
        options: {
          servers: Env.natsServers,
        },
      },
    ]),
  ]
})
export class NatsModule {}
