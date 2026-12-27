import { Router } from "express";
import {
    allowedFor,
    currentUser,
    HttpError,
    listedFor,
    requireAuth,
} from "../auth.ts";
import { db } from "../db.ts";
import {
    addMaintenance,
    isTimeZone,
    removeMaintenance,
} from "../maintenance.ts";

export const maintenance = Router();

maintenance.get("/maintenance-windows", requireAuth, async (req, res) => {
    res.json({
        windows: await db.maintenanceWindow.findMany({
            where: listedFor(req),
            orderBy: { date: "asc" },
        }),
    });
});

maintenance.post("/maintenance-window", requireAuth, async (req, res) => {
    const { date, timeSlot, repeat, timeZone } = req.body ?? {};
    if (!date || !timeSlot) throw new HttpError(400, "Missing required fields");
    if (!/^\d\d:00 - \d\d:00$/.test(timeSlot)) {
        throw new HttpError(400, "Time must look like 02:00 - 04:00");
    }
    if (Number.isNaN(Date.parse(date))) {
        throw new HttpError(400, "Date is not valid");
    }
    const user = await currentUser(req);
    const window = await db.maintenanceWindow.create({
        data: {
            userId: user.id,
            orgId: req.orgId,
            date: new Date(date),
            timeSlot,
            repeat,
            timeZone: isTimeZone(timeZone) ? timeZone : null,
        },
    });
    addMaintenance(window);
    res.json({ id: window.id });
});

maintenance.delete("/maintenance-window/:id", requireAuth, async (req, res) => {
    const id = String(req.params.id);
    const { count } = await db.maintenanceWindow.deleteMany({
        where: { id, ...allowedFor(req) },
    });
    if (!count) throw new HttpError(404, "Maintenance not found");
    removeMaintenance(id);
    res.json({ id });
});
