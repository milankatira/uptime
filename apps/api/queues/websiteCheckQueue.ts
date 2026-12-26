import { Queue } from "bullmq";
import redisConnection from "../lib/redis";

export const CHECK_QUEUE = "website-checks";

const checkQueue = new Queue(CHECK_QUEUE, { connection: redisConnection });

const schedulerId = (siteId: string) => `website-check-${siteId}`;

/** Creates the repeating check for a site, or updates it if it already exists. */
export async function addOrUpdateWebsiteJob(site: {
    id: string;
    interval: number;
}): Promise<void> {
    if (!site.id || site.interval <= 0) {
        throw new Error(
            "Invalid site parameters: id is required and interval must be positive",
        );
    }

    await checkQueue.upsertJobScheduler(
        schedulerId(site.id),
        { every: site.interval * 1000 },
        {
            name: "check",
            data: { websiteId: site.id },
            opts: { removeOnComplete: true, removeOnFail: 100 },
        },
    );
}

export async function deleteWebsiteJob(siteId: string) {
    await checkQueue.removeJobScheduler(schedulerId(siteId));
}
