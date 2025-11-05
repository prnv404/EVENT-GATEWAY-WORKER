import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { json, urlencoded } from 'express';
import { Logger } from '@nestjs/common';

async function bootstrap() {
    const logger = new Logger('Bootstrap');
    const app = await NestFactory.create(AppModule);
    app.use(json({ limit: '10mb' })); // Parse JSON bodies
    app.use(urlencoded({ extended: true, limit: '10mb' }));

    const port = process.env.PORT ?? 3001;
    await app.listen(port);
    
    logger.log(`🚀 Worker application is running on: http://localhost:${port}`);
    logger.log(`🏥 Health check available at: http://localhost:${port}/health`);
}
bootstrap();
