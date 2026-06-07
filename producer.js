import { Queue } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis({
  host: "127.0.0.1",
  port: 6379,
  maxRetriesPerRequest: null,
});

const notificationQueue = new Queue("email-queue", {
  connection,
});

async function init() {
  const res = await notificationQueue.add("email to user", {
    email: "abhi10sheksharma@gmail.com",
    subject: "Welcome Message",
    body: "Hey Abhishek, Welcome",
  });

  console.log("Job added to Queue", res.id);
}

init();
