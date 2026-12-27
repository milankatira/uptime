import { db } from "./db.ts";
import type { MaintenanceWindow } from "./generated/client.ts";

/** Planned work, kept in memory so checks never wake a sleeping database. */
let windows: MaintenanceWindow[] = [];

export async function syncMaintenance() {
    windows = await db.maintenanceWindow.findMany();
}

export function addMaintenance(window: MaintenanceWindow) {
    windows.push(window);
}

export function removeMaintenance(id: string) {
    windows = windows.filter((window) => window.id !== id);
}

/**
 * Whether alerts for something are paused. An organization's maintenance covers
 * everything in it, and personal maintenance everything personal.
 */
export function inMaintenance(of: { userId: string; orgId: string | null }) {
    const now = new Date();
    return windows.some(
        (window) =>
            window.orgId === of.orgId &&
            (of.orgId !== null || window.userId === of.userId) &&
            isRunning(window, now),
    );
}

const DAY = 86_400_000;

/** `date` is midnight on the first day, where it was planned. */
export function isRunning(
    {
        date,
        timeSlot,
        repeat,
        timeZone,
    }: Pick<MaintenanceWindow, "date" | "timeSlot" | "repeat" | "timeZone">,
    now: Date,
) {
    const first = localTime(date, date, timeZone);
    const local = localTime(now, date, timeZone);
    const [start, end] = timeSlot.split(" - ").map((time) => parseInt(time));
    const hour = local.getUTCHours();
    // The last slot of the day ends at 00:00.
    if (hour < start! || hour >= (end || 24)) return false;

    const days = Math.floor(local.getTime() / DAY - first.getTime() / DAY);
    if (days < 0) return false;
    switch (repeat) {
        case "daily":
            return true;
        case "weekly":
            return days % 7 === 0;
        case "monthly":
            return local.getUTCDate() === first.getUTCDate();
        default:
            return days === 0;
    }
}

/** The clock time in a time zone, as if that clock showed UTC. */
function localTime(time: Date, midnight: Date, timeZone: string | null) {
    if (timeZone) {
        const text = time.toLocaleString("sv-SE", { timeZone });
        return new Date(`${text.replace(" ", "T")}Z`);
    }
    // Older plans have no time zone, but their midnight shows the offset.
    const offset = midnight.getTime() % DAY;
    return new Date(
        time.getTime() - (offset > DAY / 2 ? offset - DAY : offset),
    );
}

export function isTimeZone(value: unknown): value is string {
    if (typeof value !== "string") return false;
    try {
        new Intl.DateTimeFormat("en", { timeZone: value });
        return true;
    } catch {
        return false;
    }
}
