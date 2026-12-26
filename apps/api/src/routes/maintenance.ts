import { Router } from "express";
import { currentUser, HttpError, ownedBy, requireAuth } from "../auth.ts";
import { db } from "../db.ts";

export const maintenance = Router();

maintenance.get("/maintenance-windows", requireAuth, async (req, res) => {
    res.json({
        windows: await db.maintenanceWindow.findMany({
            where: { ...ownedBy(req), orgId: req.orgId },
            orderBy: { date: "asc" },
        }),
    });
});

maintenance.post("/maintenance-window", requireAuth, async (req, res) => {
    const { date, timeSlot, repeat } = req.body ?? {};
    if (!date || !timeSlot) throw new HttpError(400, "Missing required fields");
    const user = await currentUser(req);
    const { id } = await db.maintenanceWindow.create({
        data: {
            userId: user.id,
            orgId: req.orgId,
            date: new Date(date),
            timeSlot,
            repeat,
        },
    });
    res.json({ id });
});
