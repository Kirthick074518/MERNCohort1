import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import amqplib from "amqplib/callback_api";

const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_PASS = process.env.GMAIL_PASS;
const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://localhost";
const EMAIL_QUEUE = process.env.EMAIL_QUEUE || "tasks";
const app = express();
const PORT = process.env.MAILER_SERVICE_PORT || 5002;
const transporter = GMAIL_USER && GMAIL_PASS
  ? nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_PASS.replace(/\s/g, ""),
      },
    })
  : null;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:4200" }));
app.use(express.json());

async function sendEmail({ to, subject, body, html }) {
  if (!to || !subject || !body) {
    throw new Error("Missing email payload");
  }

  if (!transporter) {
    console.log(`Email for ${to}: ${body}`);
    return;
  }

  await transporter.sendMail({
    from: process.env.FROM_EMAIL || GMAIL_USER,
    to,
    subject,
    text: body,
    html,
  });
}

app.post("/send", async (req, res) => {
  const { to, subject, body, html } = req.body || {};

  if (!to || !subject || !body) {
    return res.status(400).json({ message: "Missing email payload" });
  }

  try {
    await sendEmail({ to, subject, body, html });

    const message = transporter
      ? "Email sent successfully"
      : "Email logged because mail credentials are not configured";
    return res.status(transporter ? 200 : 202).json({ message });
  } catch (error) {
    console.error("Mailer service failed:", error.message);
    return res.status(500).json({ message: "Failed to send email" });
  }
});

function configureEmailConsumer(connection, done) {
  connection.createChannel((channelError, channel) => {
    if (channelError) {
      done(channelError);
      return;
    }

    channel.on("error", (error) => {
      console.error("RabbitMQ consumer channel error:", error.message);
    });

    channel.on("handler-error", (error, event) => {
      console.error(`RabbitMQ consumer channel ${event} handler failed:`, error.message);
    });

    channel.assertQueue(EMAIL_QUEUE, { durable: true }, (queueError) => {
      if (queueError) {
        done(queueError);
        return;
      }

      channel.prefetch(1);
      channel.consume(
        EMAIL_QUEUE,
        async (message) => {
          if (!message) {
            console.warn("RabbitMQ consumer was cancelled by the server");
            return;
          }

          let email;

          try {
            email = JSON.parse(message.content.toString());
          } catch (error) {
            console.error("Discarding invalid email queue message:", error.message);
            channel.nack(message, false, false);
            return;
          }

          try {
            await sendEmail(email);
            channel.ack(message);
          } catch (error) {
            console.error("Queued email failed:", error.message);
            channel.nack(message, false, true);
          }
        },
        { noAck: false },
        (consumeError) => {
          if (!consumeError) {
            console.log(`Mailer service is consuming queue "${EMAIL_QUEUE}"`);
          }

          done(consumeError);
        },
      );
    });
  });
}

function startEmailConsumer() {
  const connection = amqplib.connect(
    RABBITMQ_URL,
    {
      recovery: {
        setup: configureEmailConsumer,
      },
    },
    (connectionError) => {
      if (connectionError) {
        console.error("RabbitMQ consumer connection failed:", connectionError.message);
        return;
      }

      console.log("Mailer service connected to RabbitMQ");
    },
  );

  connection.on("error", (error) => {
    console.error("RabbitMQ consumer connection error:", error.message);
  });

  connection.on("handler-error", (error, event) => {
    console.error(`RabbitMQ consumer ${event} handler failed:`, error.message);
  });

  connection.on("disconnect", (error) => {
    console.warn("RabbitMQ consumer disconnected:", error.message);
  });

  connection.on("reconnect-scheduled", ({ attempt, delay }) => {
    console.warn(`RabbitMQ reconnect attempt ${attempt} scheduled in ${delay}ms`);
  });
}

app.listen(PORT, () => {
  console.log(`Mailer service is running on http://localhost:${PORT}`);
  startEmailConsumer();
});
