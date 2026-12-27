import { verifyToken } from "@clerk/backend";
import type { NextFunction, Request, Response } from "express";
import { db } from "./db.ts";

declare global {
    namespace Express {
        interface Request {
            /** Clerk user id, set by requireAuth. */
            userId: string;
            /** Clerk organization the user has chosen, if any. */
            orgId: string | null;
        }
    }
}

/** An error that is safe to show to the caller. */
export class HttpError extends Error {
    status: number;
    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

export async function requireAuth(
    req: Request,
    _res: Response,
    next: NextFunction,
) {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (!token) throw new HttpError(401, "Unauthorized");
    try {
        const claims = await verifyToken(token, {
            jwtKey: process.env.CLERK_PEM_PUBLIC_KEY,
            authorizedParties: process.env.CLERK_AUTHORIZED_PARTIES?.split(","),
            clockSkewInMs: 5000,
        });
        req.userId = claims.sub;
        // From the signed token, because a header could name any organization.
        const active = claims.o as { id?: string } | undefined;
        req.orgId = active?.id ?? claims.org_id ?? null;
    } catch {
        throw new HttpError(401, "Unauthorized");
    }
    next();
}

/** The signed-in user's database record. */
export async function currentUser(req: Request) {
    const user = await db.user.findUnique({
        where: { externalId: req.userId },
    });
    if (!user) throw new HttpError(404, "User not found");
    return user;
}

/** What lists show: the chosen organization's records, or personal ones. */
export const listedFor = (req: Request) =>
    req.orgId
        ? { orgId: req.orgId }
        : { orgId: null, user: { externalId: req.userId } };

/** Records the user may open and change: their own and their team's. */
export const allowedFor = (req: Request) => ({
    OR: [
        { user: { externalId: req.userId } },
        ...(req.orgId ? [{ orgId: req.orgId }] : []),
    ],
});
