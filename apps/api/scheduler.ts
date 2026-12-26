import { prismaClient } from "@repo/db/client";
import { addOrUpdateWebsiteJob } from "./queues/websiteCheckQueue";

/**
 * Ensures every active website has a repeating check. Safe to run repeatedly,
 * so checks come back even if Redis loses its data.
 */
export async function scheduleWebsiteChecks() {
    const sites = await prismaClient.website.findMany({
        where: { disabled: false },
        select: { id: true, interval: true },
    });
    for (const site of sites) {
        try {
            await addOrUpdateWebsiteJob(site);
        } catch (error) {
            console.error(`Could not schedule website ${site.id}:`, error);
        }
    }
    console.log(`Scheduled checks for ${sites.length} websites`);
}
