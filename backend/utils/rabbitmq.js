import amqp from "amqplib";

const QUEUE_NAME = "ping_notifications";

let connection = null;
let channel = null;

async function getChannel() {
  const url = process.env.RABBITMQ_URL;
  if (!url) return null;

  if (channel) return channel;

  connection = await amqp.connect(url);
  connection.on("error", (err) => {
    console.error("[RabbitMQ] Connection error:", err.message);
    connection = null;
    channel = null;
  });
  connection.on("close", () => {
    console.warn("[RabbitMQ] Connection closed.");
    connection = null;
    channel = null;
  });

  channel = await connection.createChannel();
  await channel.assertQueue(QUEUE_NAME, { durable: true });
  return channel;
}

/**
 * Publishes a ping notification job to RabbitMQ.
 * Returns true if queued, false if RabbitMQ is not configured or unavailable.
 */
export async function publishPingNotification(payload) {
  try {
    const ch = await getChannel();
    if (!ch) return false;

    const sent = ch.sendToQueue(
      QUEUE_NAME,
      Buffer.from(JSON.stringify(payload)),
      { persistent: true }
    );
    console.log(`[RabbitMQ] Queued ping for ${payload.recipientEmail} (buffered=${sent})`);
    return true;
  } catch (err) {
    console.error("[RabbitMQ] Failed to publish:", err.message);
    return false;
  }
}

/**
 * Starts consuming ping notification jobs from RabbitMQ.
 */
export async function startPingConsumer(handler) {
  try {
    const ch = await getChannel();
    if (!ch) {
      console.log("[RabbitMQ] RABBITMQ_URL not set; running without queue consumer.");
      return;
    }

    ch.prefetch(1);
    console.log(`[RabbitMQ] Listening on queue "${QUEUE_NAME}"`);

    ch.consume(QUEUE_NAME, async (msg) => {
      if (!msg) return;
      try {
        const data = JSON.parse(msg.content.toString());
        console.log(`[RabbitMQ] Processing ping for ${data.recipientEmail}`);
        await handler(data);
        ch.ack(msg);
      } catch (err) {
        console.error("[RabbitMQ] Error processing message:", err.message);
        ch.nack(msg, false, false);
      }
    });
  } catch (err) {
    console.error("[RabbitMQ] Failed to start consumer:", err.message);
  }
}
