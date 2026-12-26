import { PrismaClient } from "@prisma/client";

const POOL_SIZE = 5;

/** Can't reach the server, and server closed the connection. */
const CONNECTION_ERRORS = ["P1001", "P1017"];

function databaseUrl() {
    if (!process.env.DATABASE_URL) return undefined;
    const url = new URL(process.env.DATABASE_URL);
    if (!url.searchParams.has("connection_limit")) {
        url.searchParams.set("connection_limit", String(POOL_SIZE));
    }
    return url.toString();
}

/**
 * Serverless databases such as Neon drop connections when they sleep. Every
 * pooled connection can then fail once, so retry enough to get past them all.
 */
export const prismaClient = new PrismaClient({
    datasourceUrl: databaseUrl(),
}).$extends({
    query: {
        async $allOperations({ args, query }) {
            for (let attempt = 0; ; attempt++) {
                try {
                    return await query(args);
                } catch (error: any) {
                    const code = error?.code ?? error?.errorCode;
                    if (
                        attempt > POOL_SIZE ||
                        !CONNECTION_ERRORS.includes(code)
                    ) {
                        throw error;
                    }
                    await new Promise((resolve) =>
                        setTimeout(resolve, attempt * 100),
                    );
                }
            }
        },
    },
});
