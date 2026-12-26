import { prismaClient } from "@repo/db/client";
import {
    monitoredSites,
    monitorSite,
    stopMonitoring,
} from "./lib/monitoredSites";

/** Makes Redis match the database. Returns how many sites are active. */
export async function syncSites() {
    // Read first, so a site added while this runs is not mistaken for a stale one.
    const monitored = await monitoredSites();
    const active = await prismaClient.website.findMany({
        where: { disabled: false },
    });

    const activeIds = new Set(active.map((site) => site.id));
    for (const { id } of monitored) {
        if (!activeIds.has(id)) await stopMonitoring(id);
    }
    for (const site of active) await monitorSite(site);

    console.log(`Monitoring ${active.length} websites`);
    return active.length;
}
