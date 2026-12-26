import { Worker } from "bullmq";
import redisConnection from "./lib/redis";
import { CHECK_QUEUE } from "./queues/websiteCheckQueue";
import { scheduleWebsiteChecks } from "./scheduler";
import { checkWebsite, pruneOldTicks } from "./services/checkService";

const HOUR = 3_600_000;

const worker = new Worker(
    CHECK_QUEUE,
    (job) => checkWebsite(job.data.websiteId),
    // Checks mostly wait on the network, so one slow site must not hold up the rest.
    { connection: redisConnection, concurrency: 20 },
);

worker.on("failed", (job, error) =>
    console.error(`Check failed for ${job?.data.websiteId}:`, error),
);
worker.on("error", (error) => console.error("Worker error:", error));

/** Runs a task now and then on an interval, logging failures. */
function runEvery(ms: number, name: string, task: () => Promise<void>) {
    const run = () =>
        task().catch((error) => console.error(`${name} failed:`, error));
    run();
    setInterval(run, ms);
}

runEvery(HOUR / 12, "Scheduling checks", scheduleWebsiteChecks);
runEvery(6 * HOUR, "Pruning old checks", pruneOldTicks);

console.log("🔨 Validator running…");
