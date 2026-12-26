import dns from "node:dns";
import { BlockList, isIP } from "node:net";

/** Lets local development monitor localhost. Never set this in production. */
const allowPrivate = process.env.ALLOW_PRIVATE_TARGETS === "true";

const blocked = new BlockList();
for (const [network, prefix] of [
    ["0.0.0.0", 8],
    ["10.0.0.0", 8],
    ["100.64.0.0", 10],
    ["127.0.0.0", 8],
    ["169.254.0.0", 16],
    ["172.16.0.0", 12],
    ["192.0.0.0", 24],
    ["192.168.0.0", 16],
    ["198.18.0.0", 15],
    ["224.0.0.0", 4],
    ["240.0.0.0", 4],
] as const) {
    blocked.addSubnet(network, prefix, "ipv4");
    // The same range written as an IPv4-mapped or NAT64 IPv6 address.
    blocked.addSubnet(`::ffff:${network}`, 96 + prefix, "ipv6");
    blocked.addSubnet(`64:ff9b::${network}`, 96 + prefix, "ipv6");
}
for (const [network, prefix] of [
    ["::", 127],
    ["fc00::", 7],
    ["fe80::", 10],
    ["ff00::", 8],
] as const) {
    blocked.addSubnet(network, prefix, "ipv6");
}

const NOT_PUBLIC = "Address is not public";

function isPrivateAddress(address: string) {
    if (allowPrivate) return false;
    return blocked.check(address, isIP(address) === 6 ? "ipv6" : "ipv4");
}

/** Throws when a URL's host is itself a private IP address. */
export function assertPublicHost(hostname: string) {
    const host = hostname.replace(/^\[|\]$/g, "");
    if (isIP(host) && isPrivateAddress(host)) throw new Error(NOT_PUBLIC);
}

/**
 * DNS lookup that refuses private addresses. Checking here, at connection
 * time, also covers redirects and hostnames that change where they point.
 */
export function publicLookup(
    hostname: string,
    options: dns.LookupOptions,
    callback: (error: Error | null, address?: any, family?: number) => void,
) {
    dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
        if (error) return callback(error);
        if (addresses.some(({ address }) => isPrivateAddress(address))) {
            return callback(new Error(NOT_PUBLIC));
        }
        if (options.all) return callback(null, addresses);
        callback(null, addresses[0]!.address, addresses[0]!.family);
    });
}

/** Returns a problem with a URL a user wants monitored, or null if it is fine. */
export function monitoredUrlError(value: unknown): string | null {
    try {
        const url = new URL(String(value));
        if (!["http:", "https:"].includes(url.protocol)) {
            return "URL must start with http:// or https://";
        }
        assertPublicHost(url.hostname);
        return null;
    } catch (error: any) {
        return error?.message === NOT_PUBLIC
            ? "URL must be publicly reachable"
            : "URL is not valid";
    }
}
