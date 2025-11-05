// src/rabbitmq/rabbitmq.module.ts
import { Module, Global, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RabbitMQService } from './rabbitmq.service';
import { RabbitMQHealthIndicator } from './rabbitmq.health';
import rabbitmqConfig from './rabbitmq.config';
import { EventModule } from 'src/modules/event/event.module';
import { EventService } from 'src/modules/event/event.service';

@Global()
@Module({
    imports: [ConfigModule.forFeature(rabbitmqConfig), EventModule],
    providers: [RabbitMQService, RabbitMQHealthIndicator],
    exports: [RabbitMQService, RabbitMQHealthIndicator],
})
export class RabbitMQModule implements OnModuleInit {
    constructor(private readonly rabbitMQService: RabbitMQService, private readonly eventService: EventService) {}

    async onModuleInit() {
        try {
            console.log('🚀 RabbitMQModule initializing...');
            console.log('🔗 RabbitMQ Service available:', !!this.rabbitMQService);
            console.log('🎯 Event Service available:', !!this.eventService);
            
            await this.rabbitMQService.connect();
            
            console.log('✅ RabbitMQ connected successfully');
            console.log('🔌 Setting up consumer for event.queue...');
            
            const consumerTag = await this.rabbitMQService.consume('event.queue', async (msg) => {
                console.log('📥 Message received in worker:', JSON.stringify(msg, null, 2));
                try {
                    await this.eventService.consumeEvent(msg);
                    console.log('✅ Message processed successfully');
                } catch (error) {
                    console.error('❌ Error in consumeEvent:', error);
                    throw error;
                }
            });
            
            console.log(`✅ Consumer registered successfully with tag: ${consumerTag}`);
        } catch (error) {
            console.error('❌ Failed to initialize RabbitMQModule:', error);
            throw error;
        }
    }
}
