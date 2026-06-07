# BullMQ Email Queue Example

![Redis Queue Architecture](./Screenshot%202026-05-09%20175113.png)

# Overview

This project demonstrates a simple background job processing system using:

- Redis
- BullMQ
- Producer
- Worker

The goal is to send emails asynchronously using a queue system.

---

# Architecture

```text
Producer → BullMQ Queue → Redis → Worker
```

Flow:

1. Producer creates a job
2. BullMQ stores the job in Redis
3. Worker listens for new jobs
4. Worker processes the job
5. Email gets sent

---

# Why Use Queues?

Without queues:

- API becomes slow
- Long tasks block requests
- Email sending delays response
- Server becomes overloaded

With BullMQ:

- Fast API response
- Background processing
- Retry support
- Better scalability
- Reliable job execution

---

# producer.js

The Producer creates jobs and pushes them into the Redis queue.

```js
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
```

---

# Step-by-Step Explanation of Producer

## 1. Create Redis Connection

```js
const connection = new IORedis({
  host: "127.0.0.1",
  port: 6379,
  maxRetriesPerRequest: null,
});
```

This connects BullMQ to Redis.

`maxRetriesPerRequest: null` is required by BullMQ workers to avoid connection issues.

---

## 2. Create Queue

```js
const notificationQueue = new Queue("email-queue", {
  connection,
});
```

Creates a queue named:

```text
email-queue
```

BullMQ stores jobs inside Redis under this queue.

---

## 3. Add Job to Queue

```js
await notificationQueue.add("email to user", {
  email: "abhi10sheksharma@gmail.com",
  subject: "Welcome Message",
  body: "Hey Abhishek, Welcome",
});
```

This pushes a job into Redis.

Job Name:

```text
email to user
```

Job Data:

```json
{
  "email": "abhi10sheksharma@gmail.com",
  "subject": "Welcome Message",
  "body": "Hey Abhishek, Welcome"
}
```

---

# worker.js

The Worker listens to the queue and processes jobs.

```js
import { Worker } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis({
  host: "127.0.0.1",
  port: 6379,
  maxRetriesPerRequest: null,
});

const sendEmail = () => {
  return new Promise((res, rej) => setTimeout(() => res(), 5000));
};

const worker = new Worker(
  "email-queue",
  async (job) => {
    console.log(`Message received with id: ${job.id}`);
    console.log(`Processing message`);
    console.log(`Sending email to ${job.data.email}`);
    await sendEmail();
    console.log("Email sent");
  },
  {
    connection,
  },
);

console.log("worker started");
```

---

# Step-by-Step Explanation of Worker

## 1. Create Worker

```js
const worker = new Worker(
  "email-queue",
```

The worker listens to:

```text
email-queue
```

Whenever a new job arrives, the worker processes it.

---

## 2. Receive Job

```js
async (job) => {
```

BullMQ automatically passes the job object.

Example job:

```json
{
  "id": "1",
  "name": "email to user",
  "data": {
    "email": "abhi10sheksharma@gmail.com",
    "subject": "Welcome Message",
    "body": "Hey Abhishek, Welcome"
  }
}
```

---

## 3. Access Job Data

```js
job.data.email;
```

This accesses the payload sent by the producer.

---

## 4. Simulate Email Sending

```js
await sendEmail();
```

This simulates a slow task using:

```js
setTimeout();
```

Delay:

```text
5 seconds
```

---

# What Happens Internally?

## Step 1

Producer adds job:

```text
email to user
```

to Redis.

---

## Step 2

Redis stores the job temporarily.

---

## Step 3

Worker continuously polls Redis for jobs.

---

## Step 4

Worker picks the job.

---

## Step 5

Worker processes the email task.

---

## Step 6

BullMQ marks the job as completed.

---

# Job Lifecycle in BullMQ

```text
waiting
   ↓
active
   ↓
completed
```

If something fails:

```text
failed
```

---

# Real Execution Flow

## Terminal 1

Run Redis:

```bash
redis-server
```

---

## Terminal 2

Run Worker:

```bash
node worker.js
```

Output:

```text
worker started
```

---

## Terminal 3

Run Producer:

```bash
node producer.js
```

Output:

```text
Job added to Queue 1
```

---

## Worker Output

```text
Message received with id: 1
Processing message
Sending email to abhi10sheksharma@gmail.com
Email sent
```

---

# Why Worker is Separate?

Workers are usually separate services because:

- Heavy jobs should not block API server
- Multiple workers can process jobs
- Better scalability
- Better fault isolation

Example:

```text
API Server
Worker 1
Worker 2
Worker 3
```

All workers can consume jobs from the same queue.

---

# BullMQ Features You Can Add Later

## Retries

```js
await notificationQueue.add("email to user", data, {
  attempts: 3,
});
```

---

## Delayed Jobs

```js
delay: 5000;
```

Runs after 5 seconds.

---

## Concurrency

```js
{
  connection,
  concurrency: 5,
}
```

Processes 5 jobs simultaneously.

---

## Cron Jobs

BullMQ supports repeatable scheduled jobs.

Example:

```text
Send daily reports
```

---

# Real World Use Cases

- Email systems
- Notifications
- Payment processing
- Video transcoding
- Image resizing
- AI task execution
- Analytics pipelines
- Report generation

---

# Key Learning

BullMQ helps move heavy or slow tasks away from the main API request cycle into background workers using Redis queues.
