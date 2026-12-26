import { monitoredSites } from "./lib/monitoredSites";
import { syncSites } from "./scheduler";
import { checkWebsite, pruneOldTicks } from "./services/checkService";
import { flushTicks } from "./services/tickBuffer";

const POLL_MS = 1000;
const SYNC_MS = (Number(process.env.SYNC_MINUTES) || 30) * 60_000;
const MAX_CONCURRENT = 50;

const lastCheck = new Map<string, number>();
const running = new Set<string>();
let expectedSites = 0;
let syncing = false;

/**
 * Does all routine database work in one go, so the database can sleep until
 * the next sync.
 */
async function sync() {
    if (syncing) return;
    syncing = true;
    try {
        expectedSites = await syncSites();
        await flushTicks();
        await pruneOldTicks();
    } catch (error) {
        console.error("Sync failed:", error);
    } finally {
        syncing = false;
    }
}

/** Starts a check for every site that is due. */
async function runDueChecks() {
    const sites = await monitoredSites();
    // Redis lost its data, so restore the list instead of waiting for a sync.
    if (!sites.length && expectedSites) return sync();

    for (const site of sites) {
        if (running.size >= MAX_CONCURRENT) return;

        const elapsed = Date.now() - (lastCheck.get(site.id) ?? 0);
        // Half a poll of slack keeps checks from drifting later each time.
        const due = elapsed >= site.interval * 1000 - POLL_MS / 2;
        if (!due || running.has(site.id)) continue;

        lastCheck.set(site.id, Date.now());
        running.add(site.id);
        checkWebsite(site)
            .catch((error) =>
                console.error(`Check failed for ${site.url}:`, error),
            )
            .finally(() => running.delete(site.id));
    }
}

sync();
setInterval(sync, SYNC_MS);
setInterval(
    () =>
        runDueChecks().catch((error) =>
            console.error("Could not start checks:", error),
        ),
    POLL_MS,
);

console.log("🔨 Validator running…");
