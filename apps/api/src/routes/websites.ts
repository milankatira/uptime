import { Router, type Request } from "express";
import {
    allowedFor,
    currentUser,
    HttpError,
    listedFor,
    requireAuth,
} from "../auth.ts";
import { db } from "../db.ts";
import { flushTicks, monitorSite, stopMonitoring } from "../monitor.ts";
import { monitoredUrlError } from "../publicAddress.ts";

const MIN_INTERVAL = 30;
const MAX_INTERVAL = 86_400;
const MAX_KEYWORD = 200;
/** Enough checks to fill the dashboard's 30 minute chart. */
const RECENT_TICKS = 60;

const DAY = 86_400_000;
const RANGES: Record<string, { ms: number; bin: string }> = {
    "30m": { ms: 30 * 60_000, bin: "3 minutes" },
    "1w": { ms: 7 * DAY, bin: "1 day" },
    "1m": { ms: 30 * DAY, bin: "1 day" },
};

function parseWebsite(body: any) {
    const url = body?.url;
    const interval = Number(body?.interval ?? 60);
    if (!url) throw new HttpError(400, "URL is required");
    if (
        !Number.isInteger(interval) ||
        interval < MIN_INTERVAL ||
        interval > MAX_INTERVAL
    ) {
        throw new HttpError(
            400,
            `Interval must be ${MIN_INTERVAL} to ${MAX_INTERVAL} seconds`,
        );
    }
    const urlError = monitoredUrlError(url);
    if (urlError) throw new HttpError(400, urlError);
    // Left out means unchanged, and empty means no longer needed.
    const keyword = body?.keyword;
    if (keyword != null && typeof keyword !== "string") {
        throw new HttpError(400, "Required text must be text");
    }
    if (keyword && keyword.length > MAX_KEYWORD) {
        throw new HttpError(
            400,
            `Required text can be up to ${MAX_KEYWORD} characters`,
        );
    }
    return {
        url: String(url),
        interval,
        keyword: keyword === undefined ? undefined : keyword?.trim() || null,
    };
}

async function findWebsite(req: Request) {
    const site = await db.website.findFirst({
        where: {
            id: String(req.params.id),
            disabled: false,
            ...allowedFor(req),
        },
    });
    if (!site) throw new HttpError(404, "Website not found");
    return site;
}

export const websites = Router();

websites.get("/websites", requireAuth, async (req, res) => {
    await flushTicks();
    const sites = await db.website.findMany({
        where: { ...listedFor(req), disabled: false },
    });
    const counts = await db.websiteTick.groupBy({
        by: ["websiteId", "status"],
        where: { websiteId: { in: sites.map((site) => site.id) } },
        _count: true,
    });

    res.json({
        websites: await Promise.all(
            sites.map(async (site) => {
                const own = counts.filter((c) => c.websiteId === site.id);
                const total = own.reduce((sum, c) => sum + c._count, 0);
                const good = own.find((c) => c.status === "Good")?._count ?? 0;
                return {
                    ...site,
                    uptimePercentage: total ? (good / total) * 100 : 0,
                    ticks: await db.websiteTick.findMany({
                        where: { websiteId: site.id },
                        orderBy: { createdAt: "desc" },
                        take: RECENT_TICKS,
                    }),
                };
            }),
        ),
    });
});

websites.post("/website", requireAuth, async (req, res) => {
    const data = parseWebsite(req.body);
    const user = await currentUser(req);
    const site = await db.website.create({
        data: { ...data, userId: user.id, orgId: req.orgId },
    });
    monitorSite(site);
    res.json(site);
});

websites.put("/website/:id", requireAuth, async (req, res) => {
    const data = parseWebsite(req.body);
    const before = await findWebsite(req);
    const site = await db.website.update({
        where: { id: before.id },
        data: {
            ...data,
            // Another address has another certificate.
            ...(data.url !== before.url && {
                certificateExpiresAt: null,
                certificateWarnedDays: null,
            }),
        },
    });
    monitorSite(site);
    res.json(site);
});

websites.delete("/website", requireAuth, async (req, res) => {
    const id = req.body?.websiteId;
    if (!id) throw new HttpError(400, "Website ID is required");
    const { count } = await db.website.updateMany({
        where: { id: String(id), ...allowedFor(req) },
        data: { disabled: true },
    });
    if (!count) throw new HttpError(404, "Website not found");
    stopMonitoring(String(id));
    res.json({ message: "Deleted website successfully" });
});

/** Public, because shared status pages use it. */
websites.get("/website/status", async (req, res) => {
    const id = req.query.websiteId;
    if (!id) throw new HttpError(400, "Website ID is required");
    const range = RANGES[String(req.query.duration)] ?? RANGES["1w"]!;

    await flushTicks();
    const site = await db.website.findFirst({
        where: { id: String(id), disabled: false },
        select: {
            id: true,
            url: true,
            interval: true,
            _count: { select: { ticks: true } },
        },
    });
    if (!site) throw new HttpError(404, "Website not found");

    const averagedTicks = await db.$queryRaw<
        { windowStart: Date; avgLatency: number; status: "Good" | "Bad" }[]
    >`
        SELECT
            date_bin(${range.bin}::interval, "createdAt", TIMESTAMP '1970-01-01') AS "windowStart",
            AVG(latency) AS "avgLatency",
            CASE WHEN AVG((status = 'Good')::int) >= 0.5 THEN 'Good' ELSE 'Bad' END AS status
        FROM "WebsiteTick"
        WHERE "websiteId" = ${site.id}
            AND "createdAt" >= ${new Date(Date.now() - range.ms)}
        GROUP BY 1
        ORDER BY 1 DESC`;

    const { _count, ...rest } = site;
    const good = averagedTicks.filter((tick) => tick.status === "Good").length;
    res.json({
        ...rest,
        totalTicks: _count.ticks,
        averagedTicks,
        uptimePercentage: averagedTicks.length
            ? (good / averagedTicks.length) * 100
            : 0,
    });
});

/** The latest 30 failed checks. */
websites.get("/website/error-graph", requireAuth, async (req, res) => {
    const id = req.query.websiteId;
    if (!id) throw new HttpError(400, "Website ID is required");
    const site = await db.website.findFirst({
        where: { id: String(id), ...allowedFor(req) },
    });
    if (!site) throw new HttpError(404, "Website not found");

    await flushTicks();
    const ticks = await db.websiteTick.findMany({
        where: { websiteId: site.id, status: "Bad" },
        orderBy: { createdAt: "desc" },
        take: 30,
    });
    res.json(
        ticks.map(({ createdAt, status }) => ({
            timestamp: createdAt,
            status,
        })),
    );
});

/** Its settings. Last, so it doesn't catch the fixed paths above. */
websites.get("/website/:id", requireAuth, async (req, res) => {
    res.json(await findWebsite(req));
});
