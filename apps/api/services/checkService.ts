import axios from "axios";
import { prismaClient } from "@repo/db/client";
import { IncidentNotification } from "@repo/email/emails/IncidentNotification";
import { IncidentResolvedNotification } from "@repo/email/emails/IncidentResolvedNotification";
import { deleteWebsiteJob } from "../queues/websiteCheckQueue";
import { assertPublicHost, publicLookup } from "../lib/publicAddress";
import { alertUser, incidentEmailProps } from "./alertService";

/** Failed checks in a row before we alert, so one network blip stays quiet. */
const FAILURES_BEFORE_ALERT = 2;
const MAX_TIMEOUT_MS = 30_000;
const DOWN = "WEBSITE_DOWN";

interface Site {
    id: string;
    url: string;
    userId: string;
    orgId: string | null;
}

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

export async function checkWebsite(websiteId: string) {
    const site = await prismaClient.website.findUnique({
        where: { id: websiteId },
    });
    if (!site || site.disabled) {
        await deleteWebsiteJob(websiteId);
        return;
    }

    const start = Date.now();
    const failure = await probe(
        site.url,
        Math.min(site.interval * 1000, MAX_TIMEOUT_MS),
    );
    await prismaClient.websiteTick.create({
        data: {
            websiteId,
            status: failure ? "Bad" : "Good",
            latency: Date.now() - start,
            createdAt: new Date(),
        },
    });

    if (failure) await openIncident(site, failure);
    else await resolveIncidents(site);
}

async function openIncident(site: Site, cause: string) {
    const alreadyOpen = await prismaClient.incident.findFirst({
        where: {
            websiteId: site.id,
            errorCode: DOWN,
            status: { not: "Resolved" },
        },
    });
    if (alreadyOpen) return;

    const recent = await prismaClient.websiteTick.findMany({
        where: { websiteId: site.id },
        orderBy: { createdAt: "desc" },
        take: FAILURES_BEFORE_ALERT,
    });
    if (
        recent.length < FAILURES_BEFORE_ALERT ||
        recent.some((tick) => tick.status === "Good")
    ) {
        return;
    }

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

async function resolveIncidents(site: Site) {
    const open = await prismaClient.incident.findMany({
        where: {
            websiteId: site.id,
            errorCode: DOWN,
            status: { not: "Resolved" },
        },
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
}

/** Deletes checks past the retention window so the database stays small. */
export async function pruneOldTicks() {
    const days = Number(process.env.TICK_RETENTION_DAYS) || 30;
    const { count } = await prismaClient.websiteTick.deleteMany({
        where: { createdAt: { lt: new Date(Date.now() - days * 86_400_000) } },
    });
    if (count) console.log(`Pruned ${count} checks older than ${days} days`);
}
