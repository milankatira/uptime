import type { NextFunction, Request, Response } from "express";
import { prismaClient } from "@repo/db/client";

type Where = { where: { id: string; user: { externalId: string } } };

const count = {
    incident: (args: Where) => prismaClient.incident.count(args),
    heartbeat: (args: Where) => prismaClient.heartbeat.count(args),
    website: (args: Where) => prismaClient.website.count(args),
};

/**
 * Responds 404 unless the signed-in user owns the record. Requests without an
 * id pass through for the handler to validate. Use after authMiddleware.
 */
export function requireOwner(
    model: keyof typeof count,
    getId: (req: Request) => unknown,
) {
    return async (req: Request, res: Response, next: NextFunction) => {
        const id = getId(req);
        if (!id) return next();
        try {
            const owned = await count[model]({
                where: { id: String(id), user: { externalId: req.userId! } },
            });
            if (owned) return next();
            return res.status(404).json({ error: `${model} not found` });
        } catch (error) {
            console.error("Ownership check failed:", error);
            return res.status(500).json({ error: "Internal server error" });
        }
    };
}
