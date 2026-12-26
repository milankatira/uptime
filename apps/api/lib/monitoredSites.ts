import redis from "./redis";

const SITES = "monitored-sites";

/** Everything a check needs, so running one does not touch the database. */
export interface MonitoredSite {
    id: string;
    url: string;
    interval: number;
    userId: string;
    orgId: string | null;
}

/** Starts monitoring a site, or updates it. The worker picks it up in a second. */
export async function monitorSite(site: MonitoredSite) {
    const { id, url, interval, userId, orgId } = site;
    await redis.hset(
        SITES,
        id,
        JSON.stringify({ id, url, interval, userId, orgId }),
    );
}

export async function stopMonitoring(siteId: string) {
    await redis.hdel(SITES, siteId);
}

export async function monitoredSites(): Promise<MonitoredSite[]> {
    return (await redis.hvals(SITES)).map((site) => JSON.parse(site));
}
