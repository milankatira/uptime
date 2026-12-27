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
import { IncidentStatus } from "../generated/enums.ts";

export const incidents = Router();

incidents.get("/incidents", requireAuth, async (req, res) => {
    res.json({
        incidents: await db.incident.findMany({
            where: listedFor(req),
            orderBy: { date: "desc" },
        }),
    });
});

incidents.post("/incident", requireAuth, async (req, res) => {
    const { title, errorText, websiteId } = req.body ?? {};
    if (!title || !errorText) {
        throw new HttpError(400, "Title and errorText are required");
    }
    const user = await currentUser(req);
    const site =
        websiteId &&
        (await db.website.findFirst({
            where: { id: String(websiteId), ...allowedFor(req) },
        }));
    if (websiteId && !site) throw new HttpError(404, "Website not found");

    const incident = await db.incident.create({
        data: {
            userId: user.id,
            orgId: req.orgId,
            websiteId: site?.id,
            status: "Ongoing",
            errorCode: "MANUAL",
            cause: "Manual",
            errorText,
            date: new Date(),
            duration: 0,
            Timeline: {
                create: {
                    type: "start",
                    message: `Incident created manually: ${title}`,
                },
            },
        },
    });
    await alertUser(user.id, {
        title: `🚨 Incident: ${title}`,
        details: {
            ...(site && { Website: site.url }),
            Details: errorText,
            Started: incident.date.toUTCString(),
        },
        incidentId: incident.id,
    });
    res.status(201).json(incident);
});

/** Everything under one incident is only for its owner and their team. */
incidents.use("/incident/:id", requireAuth, async (req, _res, next) => {
    const owned = await db.incident.count({
        where: { id: String(req.params.id), ...allowedFor(req) },
    });
    if (!owned) throw new HttpError(404, "Incident not found");
    next();
});

incidents.get("/incident/:id", async (req, res) => {
    res.json(
        await db.incident.findUnique({
            where: { id: req.params.id },
            include: { Timeline: true },
        }),
    );
});

incidents.put("/incident/:id", async (req, res) => {
    const status = req.body?.status;
    if (!(status in IncidentStatus)) throw new HttpError(400, "Invalid status");
    res.json(
        await db.incident.update({
            where: { id: req.params.id },
            data: {
                status,
                Timeline: {
                    create: {
                        type: "status_change",
                        message: `Status updated to ${status}`,
                    },
                },
            },
            include: { Timeline: true },
        }),
    );
});

incidents.delete("/incident/:id", async (req, res) => {
    await db.incident.delete({ where: { id: req.params.id } });
    res.json({ message: "Incident deleted successfully" });
});

incidents.post("/incident/:id/comment", async (req, res) => {
    const comment = req.body?.comment;
    if (!comment) throw new HttpError(400, "Comment is required");
    res.status(201).json(
        await db.timeline.create({
            data: {
                incidentId: req.params.id,
                type: "comment",
                message: comment,
            },
        }),
    );
});

/** Sends a test alert so users can confirm their connections work. */
incidents.post("/test-incident/:heartbeatId", requireAuth, async (req, res) => {
    const heartbeat = await db.heartbeat.findFirst({
        where: { id: String(req.params.heartbeatId), ...allowedFor(req) },
    });
    if (!heartbeat) throw new HttpError(404, "Heartbeat not found");

    const incident = await db.incident.create({
        data: {
            userId: heartbeat.userId,
            orgId: heartbeat.orgId,
            status: "Ongoing",
            errorCode: "TEST",
            cause: "Test Alert",
            errorText: "This is a test alert",
            date: new Date(),
            duration: 0,
            Timeline: {
                create: {
                    type: "start",
                    message: `Test incident created for ${heartbeat.name}`,
                },
            },
        },
    });
    await alertUser(heartbeat.userId, {
        title: `🔔 Test alert for ${heartbeat.name}`,
        details: { Note: "Your alerts are working." },
        incidentId: incident.id,
    });
    res.json({ message: "Test alert sent successfully" });
});
