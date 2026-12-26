import axios from "axios";
import { prismaClient } from "@repo/db/client";
import { IncidentNotification } from "@repo/email/emails/IncidentNotification";
import { IncidentResolvedNotification } from "@repo/email/emails/IncidentResolvedNotification";
import redis from "../lib/redis";
import type { MonitoredSite } from "../lib/monitoredSites";
import { assertPublicHost, publicLookup } from "../lib/publicAddress";
import { alertUser, incidentEmailProps } from "./alertService";
import { bufferTick } from "./tickBuffer";

/** Failed checks in a row before we alert, so one network blip stays quiet. */
const FAILURES_BEFORE_ALERT = 2;
const MAX_TIMEOUT_MS = 30_000;
const DOWN = "WEBSITE_DOWN";

/** Each site's failure streak and whether it has an open incident. */
const stateKey = (siteId: string) => `check-state:${siteId}`;

/** Requests a URL without downloading its body. Returns null when it is up. */
async function probe(url: string, timeoutMs: number): Promise<string | null> {
    try {
        assertPublicHost(new URL(url).hostname);
        const response = await axios.get(url, {
            lookup: publicLookup as any,
            beforeRedirect: (options) => assertPublicHost(options.hostname),
            proxy: false,
            // axios' own timeout does not cover every connection phase.
            signal: AbortSignal.timeout(timeoutMs),
            responseType: "stream",
            validateStatus: () => true,
        });
        response.data.destroy();
        return response.status >= 400 ? `HTTP ${response.status}` : null;
    } catch (error: any) {
        if (axios.isCancel(error)) return `No response in ${timeoutMs / 1000}s`;
        return error?.message || "Request failed";
    }
}

const openIncidentsFor = (websiteId: string) => ({
    websiteId,
    errorCode: DOWN,
    status: { not: "Resolved" as const },
});

/** Reads the site's state, rebuilding it from the database if Redis lost it. */
async function hasOpenIncident(siteId: string) {
    const known = await redis.hget(stateKey(siteId), "open");
    if (known !== null) return known === "1";

    const open = await prismaClient.incident.count({
        where: openIncidentsFor(siteId),
    });
    await redis.hset(stateKey(siteId), "open", open ? 1 : 0);
    return open > 0;
}

/** Checks a site. Only touches the database when the site goes down or recovers. */
export async function checkWebsite(site: MonitoredSite) {
    const start = Date.now();
    const failure = await probe(
        site.url,
        Math.min(site.interval * 1000, MAX_TIMEOUT_MS),
    );
    await bufferTick({
        websiteId: site.id,
        status: failure ? "Bad" : "Good",
        latency: Date.now() - start,
        createdAt: new Date(),
    });

    const open = await hasOpenIncident(site.id);
    if (!failure) {
        await redis.hset(stateKey(site.id), "failures", 0);
        if (open) await resolveIncidents(site);
        return;
    }
    const failures = await redis.hincrby(stateKey(site.id), "failures", 1);
    if (!open && failures >= FAILURES_BEFORE_ALERT) {
        await openIncident(site, failure);
    }
}

async function openIncident(site: MonitoredSite, cause: string) {
    const incident = await prismaClient.incident.create({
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

    await redis.hset(stateKey(site.id), "open", 1);

    await alertUser(site.userId, {
        text: `🔴 ${site.url} is down: ${cause}`,
        subject: `🔴 ${site.url} is down`,
        template: IncidentNotification,
        props: {
            ...incidentEmailProps(incident.id),
            heartbeatName: site.url,
            incidentCause: cause,
            startedAt: incident.date.toUTCString(),
        },
    });
}

async function resolveIncidents(site: MonitoredSite) {
    const open = await prismaClient.incident.findMany({
        where: openIncidentsFor(site.id),
    });

    for (const incident of open) {
        const now = new Date();
        await prismaClient.incident.update({
            where: { id: incident.id },
            data: {
                status: "Resolved",
                duration: Math.round(
                    (now.getTime() - incident.date.getTime()) / 1000,
                ),
                Timeline: {
                    create: { type: "resolved", message: "Website is back up" },
                },
            },
        });

        await alertUser(site.userId, {
            text: `🟢 ${site.url} is back up`,
            subject: `🟢 ${site.url} is back up`,
            template: IncidentResolvedNotification,
            props: {
                ...incidentEmailProps(incident.id),
                heartbeatName: site.url,
                incidentCause: incident.cause ?? undefined,
                startedAt: incident.date.toUTCString(),
                resolvedAt: now.toUTCString(),
            },
        });
    }
    await redis.hset(stateKey(site.id), "open", 0);
}

/** Deletes checks past the retention window so the database stays small. */
export async function pruneOldTicks() {
    const days = Number(process.env.TICK_RETENTION_DAYS) || 30;
    const { count } = await prismaClient.websiteTick.deleteMany({
        where: { createdAt: { lt: new Date(Date.now() - days * 86_400_000) } },
    });
    if (count) console.log(`Pruned ${count} checks older than ${days} days`);
}
