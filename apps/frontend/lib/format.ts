const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** For example "2 minutes ago". */
export function timeAgo(date: string | Date) {
    const seconds = (new Date(date).getTime() - Date.now()) / 1000;
    const size = Math.abs(seconds);
    if (size < 60) return "just now";
    if (size < 3600) return relative.format(Math.round(seconds / 60), "minute");
    if (size < 86_400) return relative.format(Math.round(seconds / 3600), "hour");
    if (size < 30 * 86_400) {
        return relative.format(Math.round(seconds / 86_400), "day");
    }
    return formatDate(date);
}

export const formatDate = (date: string | Date) =>
    new Date(date).toLocaleDateString("en", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

export const formatDateTime = (date: string | Date) =>
    new Date(date).toLocaleString("en", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
    });

/** For example "5 minutes" or "1 hour", in the largest unit that fits. */
export function formatSeconds(seconds: number) {
    const [size, unit]: [number, string] =
        seconds >= 86_400
            ? [86_400, "day"]
            : seconds >= 3600
              ? [3600, "hour"]
              : seconds >= 60
                ? [60, "minute"]
                : [1, "second"];
    const amount = Math.round((seconds / size) * 10) / 10;
    return `${amount} ${unit}${amount === 1 ? "" : "s"}`;
}

/** For example "every minute" or "every 5 minutes". */
export const formatEvery = (seconds: number) =>
    `every ${formatSeconds(seconds).replace(/^1 /, "")}`;

/** A URL without its scheme or trailing slash. */
export const shortUrl = (url: string) =>
    url.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** 100% only when nothing failed, so 99.99 never rounds up to it. */
export const formatPercent = (percent: number) =>
    percent === 100 ? "100%" : `${Math.min(percent, 99.9).toFixed(1)}%`;

/** How long something has lasted, such as "for 8 minutes". */
export function formatSince(date: string | Date) {
    const seconds = (Date.now() - new Date(date).getTime()) / 1000;
    if (seconds < 60) return "just now";
    const unit = seconds < 3570 ? 60 : seconds < 84_600 ? 3600 : 86_400;
    return `for ${formatSeconds(Math.round(seconds / unit) * unit)}`;
}

/** For example "Wed, Jan 6". */
export const formatWeekday = (date: string | Date) =>
    new Date(date).toLocaleDateString("en", {
        weekday: "short",
        day: "numeric",
        month: "short",
    });
