import { isIP } from "node:net";
import tls from "node:tls";
import { alertUser } from "./alerts.ts";
import { db } from "./db.ts";
import type { Website } from "./generated/client.ts";
import { assertPublicHost, publicLookup } from "./publicAddress.ts";

const DAY = 86_400_000;
const TIMEOUT_MS = 10_000;
/** Warn when this many days are left, soonest first. */
const WARN_DAYS = [1, 7, 14];

/**
 * Saves when a site's certificate expires, and warns its owner in time.
 * Returns the site when something changed. The database is only used then, so
 * these checks don't keep it awake.
 */
export async function checkCertificate(site: Website): Promise<Website | null> {
    const certificate = await readCertificate(new URL(site.url));
    if (!certificate) return null;

    const { from, to } = certificate;
    const daysLeft = (to.getTime() - Date.now()) / DAY;
    // Certificates that only last days are renewed late, so warn later too.
    const lifetime = (to.getTime() - from.getTime()) / DAY;
    const reached =
        WARN_DAYS.find((days) => daysLeft <= days && days < lifetime / 3) ??
        null;
    const warned = site.certificateWarnedDays;
    const warn = reached !== null && (warned === null || reached < warned);

    if (
        !warn &&
        reached === warned &&
        site.certificateExpiresAt?.getTime() === to.getTime()
    ) {
        return null;
    }
    const [updated] = await db.website.updateManyAndReturn({
        // The address may have been edited while its certificate was read.
        where: { id: site.id, url: site.url, disabled: false },
        data: { certificateExpiresAt: to, certificateWarnedDays: reached },
    });
    if (!updated) return null;

    if (warn) {
        const { host } = new URL(site.url);
        const days = Math.floor(daysLeft);
        const when =
            days < 1
                ? "in less than a day"
                : `in ${days} day${days > 1 ? "s" : ""}`;
        await alertUser(site.userId, {
            title: `🟠 The SSL certificate for ${host} expires ${when}`,
            details: { Expires: to.toUTCString() },
        });
    }
    return updated;
}

/** Null when there is no secure connection. The uptime check reports that. */
function readCertificate(url: URL): Promise<{ from: Date; to: Date } | null> {
    const host = url.hostname.replace(/^\[|\]$/g, "");
    assertPublicHost(host);
    return new Promise((resolve) => {
        const socket = tls.connect({
            host,
            port: Number(url.port) || 443,
            servername: isIP(host) ? undefined : host,
            lookup: publicLookup as any,
            // Only the dates matter here. The uptime check verifies the rest.
            rejectUnauthorized: false,
        });
        const finish = (result: { from: Date; to: Date } | null) => {
            clearTimeout(timer);
            socket.destroy();
            resolve(result);
        };
        const timer = setTimeout(() => finish(null), TIMEOUT_MS);
        socket.once("error", () => finish(null));
        socket.once("secureConnect", () => {
            const { valid_from, valid_to } = socket.getPeerCertificate();
            finish(
                valid_to
                    ? { from: new Date(valid_from), to: new Date(valid_to) }
                    : null,
            );
        });
    });
}
