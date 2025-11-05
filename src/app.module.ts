// src/app.module.ts
import { Module } from '@nestjs/common';
import { AppService } from './app.service';
import { AppController } from './app.controller';
import { GraphqlConfigModule } from './graphql.module';
import { DatabaseModule } from './database/drizzle.module';
import { ComplexityPlugin } from './common/graphql/plugins/complexity.plugin';
import { LoggingPlugin } from './common/graphql/plugins/logging.plugin';
import { GraphqlExceptionFilter } from './common/filters/graphql-exception.filter';
import { APP_FILTER } from '@nestjs/core';
import { AppConfigModule } from './config/config.module';
import { RabbitMQModule } from './queue/rabbitmq.module';
import { TerminusModule } from '@nestjs/terminus';
import { EventModule } from './modules/event/event.module';

@Module({
    imports: [
        AppConfigModule,
        DatabaseModule,
        TerminusModule,
        EventModule, // ← Must come before RabbitMQModule
        RabbitMQModule,
        // GraphqlConfigModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        // ComplexityPlugin,
        // LoggingPlugin,
        // {
        //     provide: APP_FILTER,
        //     useClass: GraphqlExceptionFilter,
        // },
    ],
})
export class AppModule {}
