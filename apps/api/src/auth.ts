import { verifyToken } from "@clerk/backend";
import type { NextFunction, Request, Response } from "express";
import { db } from "./db.ts";

declare global {
    namespace Express {
        interface Request {
            /** Clerk user id, set by requireAuth. */
            userId: string;
            /** Clerk organization the request is for, if any. */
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
        const { sub } = await verifyToken(token, {
            jwtKey: process.env.CLERK_PEM_PUBLIC_KEY,
            authorizedParties: process.env.CLERK_AUTHORIZED_PARTIES?.split(","),
            clockSkewInMs: 5000,
        });
        req.userId = sub;
        req.orgId = req.header("orgid") || null;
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

/** Limits a query to records the signed-in user owns. */
export const ownedBy = (req: Request) => ({
    user: { externalId: req.userId },
});
