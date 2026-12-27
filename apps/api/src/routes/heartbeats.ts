import { Router } from "express";
import { alertUser } from "../alerts.ts";
import {
    allowedFor,
    currentUser,
    HttpError,
    listedFor,
    requireAuth,
} from "../auth.ts";
import { db } from "../db.ts";
import { HeartbeatStatus } from "../generated/enums.ts";
import { jobReported } from "../jobs.ts";
import { inMaintenance } from "../maintenance.ts";
import { resolveIncidents } from "../monitor.ts";

/** How many recent reports the list of heartbeats shows for each one. */
const LISTED_RECORDS = 30;

export const heartbeats = Router();

heartbeats.get("/heartbeat", requireAuth, async (req, res) => {
    res.json(
        await db.heartbeat.findMany({
            where: listedFor(req),
            include: {
                HeartbeatRecord: {
                    orderBy: { timestamp: "desc" },
                    take: LISTED_RECORDS,
                },
            },
        }),
    );
});

heartbeats.post("/heartbeat", requireAuth, async (req, res) => {
    const { name, interval, gracePeriod, escalation, maintenance, metadata } =
        req.body ?? {};
    if (!name || !interval || !gracePeriod) {
        throw new HttpError(400, "Missing required fields");
    }
    const user = await currentUser(req);
    const { id } = await db.heartbeat.create({
        data: {
            userId: user.id,
            orgId: req.orgId,
            name,
            interval,
            gracePeriod,
            escalation,
            maintenance,
            metadata,
        },
    });
    res.json({ id });
});

heartbeats.get("/heartbeat-details/:id", requireAuth, async (req, res) => {
    const heartbeat = await db.heartbeat.findFirst({
        where: { id: String(req.params.id), ...allowedFor(req) },
        include: { HeartbeatRecord: { orderBy: { timestamp: "desc" } } },
    });
    if (!heartbeat) throw new HttpError(404, "Heartbeat not found");
    res.json(heartbeat);
});

/** Public, because scripts and cron jobs call it. The id acts as the secret. */
heartbeats.get("/heartbeat/:status/:id", async (req, res) => {
    const status = req.params.status.toUpperCase();
    if (!(status in HeartbeatStatus))
        throw new HttpError(400, "Invalid status");

    const id = req.params.id;
    const [heartbeat] = await db.heartbeat.updateManyAndReturn({
        where: { id },
        data: { status: status as HeartbeatStatus },
    });
    if (!heartbeat) throw new HttpError(404, "Heartbeat not found");
    await db.heartbeatRecord.create({
        data: { heartbeatId: id, status: heartbeat.status },
    });
    const quiet = inMaintenance(heartbeat);
    // After a failure nobody heard about, silence should still alert.
    jobReported(heartbeat, status !== "UP" && !quiet);

    if (status === "DOWN" && !quiet) {
        const incident = await db.incident.create({
            data: {
                status: "Ongoing",
                errorCode: "HEARTBEAT_DOWN",
                errorText: `Heartbeat ${heartbeat.name} is down`,
                date: new Date(),
                duration: 0,
                userId: heartbeat.userId,
                orgId: heartbeat.orgId,
                heartbeatId: id,
                Timeline: {
                    create: {
                        type: "STATUS_CHANGE",
                        message: "Heartbeat status changed to DOWN",
                    },
                },
            },
        });
        await alertUser(heartbeat.userId, {
            title: `🔴 Heartbeat ${heartbeat.name} is down`,
            details: { Started: incident.date.toUTCString() },
            incidentId: incident.id,
        });
    } else if (status === "UP") {
        const closed = await resolveIncidents({
            heartbeatId: id,
            status: { not: "Resolved" },
        });
        if (closed.length) {
            await alertUser(heartbeat.userId, {
                title: `🟢 ${heartbeat.name} is working again`,
                details: { Reported: new Date().toUTCString() },
                incidentId: closed[0]!.id,
            });
        }
    }

    res.type("html").send(`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Heartbeat recorded</title>
<body style="display:grid;place-content:center;min-height:100vh;margin:0;background:#0f1117;color:#fff;font:16px system-ui;text-align:center">
<h1 style="font-size:22px">Heartbeat ${status.toLowerCase()} recorded</h1>
<a href="${process.env.FRONTEND_URL}/heartbeats" style="color:#9ca3af">Back to heartbeats</a>
</body>
</html>`);
});
