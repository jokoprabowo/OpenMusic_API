import amqp from 'amqplib';
import { config } from '../../config';

export const ProducerService = {
  sendMessage: async (queue: string, message: string) => {
    const connection = await amqp.connect(config.RABBITMQ_URL!);
    const channel = await connection.createChannel();
    await channel.assertQueue(queue, {
      durable: true,
    });

    channel.sendToQueue(queue, Buffer.from(message));

    setTimeout(() => {
      connection.close();
    }, 1000);
  },
};
