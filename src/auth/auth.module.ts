import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ClerkService } from './services/clerk.service';
import { ClerkAuthGuard } from './guards/clerk-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { ClerkWebhookController } from './controllers/webhook.controller';
import { UserRepo } from '../repos/user.repo';
import { ClerkClientProvider } from './clerk.provider';
import { RepositoryModule } from 'src/repos/repository.module';

/**
 * Authentication Module
 * Provides Clerk authentication and authorization
 */
@Module({
    imports: [RepositoryModule],
    controllers: [ClerkWebhookController],
    providers: [
        ClerkClientProvider,
        ClerkService,
        UserRepo,
        {
            provide: APP_GUARD,
            useClass: ClerkAuthGuard,
        },
        {
            provide: APP_GUARD,
            useClass: RolesGuard,
        },
    ],
    exports: ['ClerkClient'],
})
export class AuthModule {}
