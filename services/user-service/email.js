import amqplib from "amqplib/callback_api";

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:4200";
const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://localhost";
const EMAIL_QUEUE = process.env.EMAIL_QUEUE || "tasks";

let publisherConnection;
let publisherChannel;
let publisherChannelPromise;

function getPublisherChannel() {
  if (publisherChannel) {
    return Promise.resolve(publisherChannel);
  }

  if (publisherChannelPromise) {
    return publisherChannelPromise;
  }

  publisherChannelPromise = new Promise((resolve, reject) => {
    amqplib.connect(RABBITMQ_URL, (connectionError, connection) => {
      if (connectionError) {
        publisherChannelPromise = null;
        reject(connectionError);
        return;
      }

      publisherConnection = connection;

      connection.on("error", (error) => {
        console.error("RabbitMQ publisher connection error:", error.message);
      });

      connection.on("handler-error", (error, event) => {
        console.error(`RabbitMQ publisher ${event} handler failed:`, error.message);
      });

      connection.on("close", () => {
        publisherConnection = null;
        publisherChannel = null;
        publisherChannelPromise = null;
      });

      connection.createConfirmChannel((channelError, channel) => {
        if (channelError) {
          publisherChannelPromise = null;
          connection.close();
          reject(channelError);
          return;
        }

        channel.on("error", (error) => {
          console.error("RabbitMQ publisher channel error:", error.message);
        });

        channel.on("handler-error", (error, event) => {
          console.error(`RabbitMQ publisher channel ${event} handler failed:`, error.message);
        });

        channel.on("close", () => {
          publisherChannel = null;
          publisherChannelPromise = null;
        });

        channel.assertQueue(EMAIL_QUEUE, { durable: true }, (queueError) => {
          if (queueError) {
            publisherChannelPromise = null;
            channel.close();
            reject(queueError);
            return;
          }

          publisherChannel = channel;
          resolve(channel);
        });
      });
    });
  });

  return publisherChannelPromise;
}

export async function sendVerificationEmail(toEmail, token) {
  const verifyLink = `${FRONTEND_URL}/verify?token=${encodeURIComponent(token)}`;
  const message = {
    to: toEmail,
    subject: "Verify your email",
    body: `Open this link to verify your email: ${verifyLink}`,
    html: `<p>Open this link to verify your email: <a href="${verifyLink}">Verify email</a></p>`,
  };
  const channel = await getPublisherChannel();

  return new Promise((resolve, reject) => {
    channel.sendToQueue(
      EMAIL_QUEUE,
      Buffer.from(JSON.stringify(message)),
      {
        contentType: "application/json",
        persistent: true,
      },
      (error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      },
    );
  });
}

export function closeEmailPublisher() {
  if (!publisherConnection) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    publisherConnection.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
}
