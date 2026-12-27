import { alertUser } from "./alerts.ts";
import { db } from "./db.ts";
import type { Heartbeat } from "./generated/client.ts";
import { inMaintenance } from "./maintenance.ts";

/*
 * Notices jobs that stop reporting. Deadlines live in memory, so waiting for a
 * report never wakes a sleeping database.
 */

const RETRY_MS = 60_000;

interface Job {
    heartbeat: Heartbeat;
    /** When a missing report counts as late. */
    dueAt: number;
    /** Whether its owner already knows it is down. */
    down: boolean;
}

/** Only jobs that have reported at least once, so new ones stay quiet. */
const jobs = new Map<string, Job>();

const allowedMs = ({ interval, gracePeriod }: Heartbeat) =>
    (interval + gracePeriod) * 1000;

/** Loads jobs this process doesn't know yet, and forgets deleted ones. */
export async function syncJobs() {
    const heartbeats = await db.heartbeat.findMany({
        include: {
            HeartbeatRecord: { orderBy: { timestamp: "desc" }, take: 1 },
        },
    });
    const existing = new Set(heartbeats.map(({ id }) => id));
    for (const id of jobs.keys()) if (!existing.has(id)) jobs.delete(id);

    for (const { HeartbeatRecord, ...heartbeat } of heartbeats) {
        const last = HeartbeatRecord[0];
        if (!last || jobs.has(heartbeat.id)) continue;
        jobs.set(heartbeat.id, {
            heartbeat,
            // A report may have been lost while this process was starting.
            dueAt: Math.max(
                last.timestamp.getTime() + allowedMs(heartbeat),
                Date.now() + heartbeat.gracePeriod * 1000,
            ),
            down: heartbeat.status !== "UP",
        });
    }
}

/** Starts the wait for a job's next report. */
export function jobReported(heartbeat: Heartbeat, down: boolean) {
    jobs.set(heartbeat.id, {
        heartbeat,
        dueAt: Date.now() + allowedMs(heartbeat),
        down,
    });
}

export function findLateJobs() {
    for (const job of jobs.values()) {
        if (job.down || Date.now() < job.dueAt) continue;
        if (inMaintenance(job.heartbeat)) continue;
        job.down = true;
        reportMissing(job.heartbeat).catch((error) => {
            console.error(`Late job ${job.heartbeat.id} not saved:`, error);
            job.down = false;
            job.dueAt = Date.now() + RETRY_MS;
        });
    }
}

async function reportMissing({ id, name, userId, orgId }: Heartbeat) {
    const [incident] = await db.$transaction([
        db.incident.create({
            data: {
                status: "Ongoing",
                errorCode: "HEARTBEAT_MISSED",
                errorText: `${name} didn't report on time`,
                cause: "No report received",
                date: new Date(),
                duration: 0,
                userId,
                orgId,
                heartbeatId: id,
                Timeline: {
                    create: { type: "start", message: "No report received" },
                },
            },
        }),
        db.heartbeat.update({ where: { id }, data: { status: "DOWN" } }),
        db.heartbeatRecord.create({
            data: { heartbeatId: id, status: "DOWN" },
        }),
    ]);
    await alertUser(userId, {
        title: `🔴 ${name} didn't report on time`,
        details: { Noticed: incident.date.toUTCString() },
        incidentId: incident.id,
    });
}
