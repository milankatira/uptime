import type { Readable } from "node:stream";
import axios from "axios";
import { alertUser } from "./alerts.ts";
import { checkCertificate } from "./certificates.ts";
import { db } from "./db.ts";
import { findLateJobs, syncJobs } from "./jobs.ts";
import { inMaintenance, syncMaintenance } from "./maintenance.ts";
import type { Prisma, Website } from "./generated/client.ts";
import { assertPublicHost, publicLookup } from "./publicAddress.ts";

/*
 * Checks websites from inside the API process. Sites, results and failure
 * streaks live in memory, and results reach Postgres in batches. That lets a
 * scale-to-zero database such as Neon sleep, which its free plan depends on.
 */

const POLL_MS = 1000;
const SYNC_MS = (Number(process.env.SYNC_MINUTES) || 30) * 60_000;
const RETENTION_MS =
    (Number(process.env.TICK_RETENTION_DAYS) || 30) * 86_400_000;
const MAX_TIMEOUT_MS = 30_000;
const MAX_CONCURRENT = 50;
const MAX_SEARCHED_BYTES = 5_000_000;
/** Failed checks in a row before we alert, so one network blip stays quiet. */
const FAILURES_BEFORE_ALERT = 2;
const CERTIFICATE_CHECK_MS = 12 * 3_600_000;
const DOWN = "WEBSITE_DOWN";

interface Monitored {
    site: Website;
    lastCheck: number;
    checking: boolean;
    failures: number;
    /** Whether the site has an open incident. */
    down: boolean;
    /** When its SSL certificate was last read. */
    lastCertificateCheck: number;
}

const monitored = new Map<string, Monitored>();
let pendingTicks: Prisma.WebsiteTickCreateManyInput[] = [];

/** Starts monitoring a site, or applies changes to it. */
export function monitorSite(site: Website, down = false) {
    const existing = monitored.get(site.id);
    if (existing) {
        if (site.url !== existing.site.url) existing.lastCertificateCheck = 0;
        existing.site = site;
        return;
    }
    monitored.set(site.id, {
        site,
        lastCheck: 0,
        checking: false,
        failures: 0,
        down,
        lastCertificateCheck: 0,
    });
}

export function stopMonitoring(siteId: string) {
    monitored.delete(siteId);
}

/** Saves waiting results. Call before reading ticks so readers see them all. */
export async function flushTicks() {
    if (!pendingTicks.length) return;
    const batch = pendingTicks;
    pendingTicks = [];
    try {
        await db.websiteTick.createMany({ data: batch });
    } catch (error) {
        pendingTicks = batch.concat(pendingTicks);
        throw error;
    }
}

export async function startMonitoring() {
    const poll = setInterval(() => {
        runDueChecks();
        findLateJobs();
    }, POLL_MS);
    const sync = setInterval(() => syncWithDatabase(), SYNC_MS);
    // The database may still be waking up, so keep trying.
    while (!(await syncWithDatabase())) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
    }
    return () => {
        clearInterval(poll);
        clearInterval(sync);
    };
}

/** Does all routine database work in one go, so it can sleep until the next. */
async function syncWithDatabase() {
    try {
        // First, so nothing alerts before planned work is known.
        await syncMaintenance();

        const known = [...monitored.keys()];
        const sites = await db.website.findMany({
            where: { disabled: false },
            include: {
                Incident: {
                    where: openDowntime,
                    select: { id: true },
                    take: 1,
                },
            },
        });
        const active = new Set(sites.map((site) => site.id));
        for (const id of known) if (!active.has(id)) stopMonitoring(id);
        for (const { Incident, ...site } of sites) {
            monitorSite(site, Incident.length > 0);
        }

        await syncJobs();

        await flushTicks();
        await db.websiteTick.deleteMany({
            where: { createdAt: { lt: new Date(Date.now() - RETENTION_MS) } },
        });
        console.log(`Monitoring ${sites.length} websites`);
        return true;
    } catch (error) {
        console.error("Database sync failed:", error);
        return false;
    }
}

function runDueChecks() {
    const entries = [...monitored.values()];
    let running = entries.filter((entry) => entry.checking).length;

    for (const entry of entries) {
        if (running >= MAX_CONCURRENT) return;
        // Half a poll of slack keeps checks from drifting later each time.
        const dueAt =
            entry.lastCheck + entry.site.interval * 1000 - POLL_MS / 2;
        if (entry.checking || Date.now() < dueAt) continue;

        running++;
        entry.checking = true;
        entry.lastCheck = Date.now();
        check(entry)
            .catch((error) =>
                console.error(`Check failed for ${entry.site.url}:`, error),
            )
            .finally(() => (entry.checking = false));
    }
}

async function check(entry: Monitored) {
    const { site } = entry;
    const start = Date.now();
    const failure = await probe(
        site,
        Math.min(site.interval * 1000, MAX_TIMEOUT_MS),
    );
    pendingTicks.push({
        websiteId: site.id,
        status: failure ? "Bad" : "Good",
        latency: Date.now() - start,
        createdAt: new Date(),
    });

    if (!failure) {
        entry.failures = 0;
        if (entry.down) await closeIncidents(entry);
        await checkCertificateIfDue(entry);
    } else if (
        ++entry.failures >= FAILURES_BEFORE_ALERT &&
        !entry.down &&
        // A site that is still down afterwards alerts then.
        !inMaintenance(site)
    ) {
        await openIncident(entry, failure);
    }
}

async function checkCertificateIfDue(entry: Monitored) {
    const { site } = entry;
    if (new URL(site.url).protocol !== "https:") return;
    if (Date.now() - entry.lastCertificateCheck < CERTIFICATE_CHECK_MS) return;
    entry.lastCertificateCheck = Date.now();
    const updated = await checkCertificate(site);
    // Keep an edit that was saved in the meantime.
    if (updated && entry.site === site) entry.site = updated;
}

/**
 * Requests a site and returns why it counts as down, or null when it is up.
 * Its body is only downloaded to look for text the owner asked for.
 */
async function probe(site: Website, timeoutMs: number): Promise<string | null> {
    try {
        assertPublicHost(new URL(site.url).hostname);
        const response = await axios.get<Readable>(site.url, {
            lookup: publicLookup as any,
            beforeRedirect: (options) => assertPublicHost(options.hostname),
            proxy: false,
            // axios' own timeout does not cover every connection phase.
            signal: AbortSignal.timeout(timeoutMs),
            responseType: "stream",
            validateStatus: () => true,
        });
        if (response.status >= 400) {
            response.data.destroy();
            return `HTTP ${response.status}`;
        }
        if (site.keyword && !(await contains(response.data, site.keyword))) {
            return `The page doesn't contain “${site.keyword}”`;
        }
        response.data.destroy();
        return null;
    } catch (error: any) {
        if (axios.isCancel(error)) return `No response in ${timeoutMs / 1000}s`;
        return error?.message || "Request failed";
    }
}

/** Searches a page as it arrives, so a large one never fills the memory. */
async function contains(body: Readable, text: string) {
    const wanted = text.toLowerCase();
    const decoder = new TextDecoder();
    let recent = "";
    let bytes = 0;
    // Leaving the loop early also ends the download.
    for await (const chunk of body) {
        recent += decoder.decode(chunk, { stream: true }).toLowerCase();
        if (recent.includes(wanted)) return true;
        // The text may be split between two chunks.
        recent = recent.slice(-wanted.length);
        bytes += chunk.length;
        if (bytes > MAX_SEARCHED_BYTES) break;
    }
    return false;
}

const openDowntime = {
    errorCode: DOWN,
    status: { not: "Resolved" },
} satisfies Prisma.IncidentWhereInput;

async function openIncident(entry: Monitored, cause: string) {
    const { site } = entry;
    const incident = await db.incident.create({
        data: {
            status: "Ongoing",
            errorCode: DOWN,
            errorText: `${site.url} is down: ${cause}`,
            cause,
            date: new Date(),
            duration: 0,
            userId: site.userId,
            orgId: site.orgId,
            websiteId: site.id,
            Timeline: {
                create: { type: "start", message: `Website down: ${cause}` },
            },
        },
    });
    entry.down = true;

    await alertUser(site.userId, {
        title: `🔴 ${site.url} is down`,
        details: { Cause: cause, Started: incident.date.toUTCString() },
        incidentId: incident.id,
    });
}

async function closeIncidents(entry: Monitored) {
    const { site } = entry;
    const closed = await resolveIncidents({
        websiteId: site.id,
        ...openDowntime,
    });
    entry.down = false;

    for (const incident of closed) {
        await alertUser(site.userId, {
            title: `🟢 ${site.url} is back up`,
            details: {
                Cause: incident.cause ?? "Unknown",
                Started: incident.date.toUTCString(),
                Resolved: incident.updatedAt.toUTCString(),
            },
            incidentId: incident.id,
        });
    }
}

/** Resolves every matching incident and returns them. */
export async function resolveIncidents(where: Prisma.IncidentWhereInput) {
    const open = await db.incident.findMany({ where });
    return Promise.all(
        open.map(({ id, date }) =>
            db.incident.update({
                where: { id },
                data: {
                    status: "Resolved",
                    duration: Math.round((Date.now() - date.getTime()) / 1000),
                    Timeline: {
                        create: { type: "resolved", message: "Back up" },
                    },
                },
            }),
        ),
    );
}
