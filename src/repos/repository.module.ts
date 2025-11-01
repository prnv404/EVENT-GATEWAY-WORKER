import { Module, Global } from '@nestjs/common';
import { DatabaseModule } from '../database/drizzle.module';

/**
 * Repository Module
 * Provides all repositories as global providers
 * Each repository is independent with full type safety and relation support
 */
@Global()
@Module({
    imports: [DatabaseModule],
    providers: [],
    exports: [],
})
export class RepositoryModule {}
