import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/client.ts";

export const db = new PrismaClient({
    adapter: new PrismaPg({
        connectionString: process.env.DATABASE_URL,
        max: 5,
        // Close idle connections before a sleeping database drops them.
        idleTimeoutMillis: 30_000,
        // Leave time for a sleeping database to wake up.
        connectionTimeoutMillis: 20_000,
    }),
});
