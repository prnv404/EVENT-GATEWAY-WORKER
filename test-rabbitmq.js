// Simple RabbitMQ test script
const amqp = require('amqplib');

async function testRabbitMQ() {
    console.log('🧪 Testing RabbitMQ connection...');
    
    try {
        // Update this URI to match your .env file
        const uri = process.env.RABBITMQ_URI || 'amqp://localhost:5672';
        console.log(`📡 Connecting to: ${uri}`);
        
        const connection = await amqp.connect(uri);
        console.log('✅ Connected to RabbitMQ');
        
        const channel = await connection.createChannel();
        console.log('✅ Channel created');
        
        // Check if exchange exists
        await channel.checkExchange('event.exchange');
        console.log('✅ event.exchange exists');
        
        // Check if queue exists
        const queueInfo = await channel.checkQueue('event.queue');
        console.log('✅ event.queue exists');
        console.log('📊 Queue info:', {
            queue: queueInfo.queue,
            messageCount: queueInfo.messageCount,
            consumerCount: queueInfo.consumerCount
        });
        
        // Set up a test consumer
        console.log('\n🎧 Setting up test consumer...');
        const { consumerTag } = await channel.consume('event.queue', (msg) => {
            if (msg) {
                console.log('\n📥 MESSAGE RECEIVED!');
                console.log('📦 Content:', msg.content.toString());
                console.log('🏷️  Routing Key:', msg.fields.routingKey);
                console.log('🔀 Exchange:', msg.fields.exchange);
                channel.ack(msg);
            }
        });
        
        console.log(`✅ Consumer registered with tag: ${consumerTag}`);
        console.log('\n⏳ Waiting for messages... (Press Ctrl+C to exit)');
        
        // Keep the script running
        process.on('SIGINT', async () => {
            console.log('\n🛑 Shutting down...');
            await channel.close();
            await connection.close();
            process.exit(0);
        });
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

testRabbitMQ();
