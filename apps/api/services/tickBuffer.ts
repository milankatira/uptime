import { randomUUID } from "node:crypto";
import { prismaClient } from "@repo/db/client";
import redis from "../lib/redis";

const PENDING = "ticks:pending";
const BATCH = 1000;

interface Tick {
    websiteId: string;
    status: "Good" | "Bad";
    latency: number;
    createdAt: Date;
}

/**
 * Check results wait in Redis and reach Postgres in batches. Writing each one
 * directly would keep a scale-to-zero database such as Neon awake all month.
 */
export async function bufferTick(tick: Tick) {
    await redis.rpush(PENDING, JSON.stringify({ id: randomUUID(), ...tick }));
}

/** Saves waiting results. Call before reading ticks so readers see them all. */
export async function flushTicks() {
    while (true) {
        // LPOP is atomic, so the API and worker can flush at the same time.
        const batch = await redis.lpop(PENDING, BATCH);
        if (!batch?.length) return;
        try {
            await prismaClient.websiteTick.createMany({
                data: batch.map((tick) => JSON.parse(tick)),
                skipDuplicates: true,
            });
        } catch (error) {
            await redis.rpush(PENDING, ...batch);
            throw error;
        }
    }
}
