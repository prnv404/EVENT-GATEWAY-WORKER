// src/database/database.module.ts
import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { upstashCache } from 'drizzle-orm/cache/upstash';
import * as schema from './schema';
import { TypedConfigService } from 'src/config/config.service';

export const DRIZZLE = Symbol('DRIZZLE');
export type DrizzleDB = NodePgDatabase<typeof schema>;

@Global()
@Module({
    imports: [ConfigModule],
    providers: [
        {
            provide: DRIZZLE,
            inject: [TypedConfigService],
            useFactory: async (configService: TypedConfigService) => {
                const pool = new Pool({
                    host: configService.get('DATABASE_HOST'),
                    port: configService.get('DATABASE_PORT'),
                    user: configService.get('DATABASE_USER'),
                    password: configService.get('DATABASE_PASSWORD'),
                    database: configService.get('DATABASE_NAME'),
                    ssl: false,
                    max: configService.get('DATABASE_POOL_SIZE'),
                    idleTimeoutMillis: 30000,
                    connectionTimeoutMillis: 2000,
                });

                return drizzle(pool, {
                    schema,
                    cache: upstashCache({
                        url: configService.get('UPSTASH_REDIS_REST_URL')!,
                        token: configService.get('UPSTASH_REDIS_REST_TOKEN')!,
                    }),
                });
            },
        },
    ],
    exports: [DRIZZLE],
})
export class DatabaseModule {}
