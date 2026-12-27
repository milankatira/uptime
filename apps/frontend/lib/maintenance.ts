export interface MaintenanceWindow {
    id: string;
    /** Midnight on the first day, in the time zone it was planned in. */
    date: string;
    /** For example "02:00 - 04:00". */
    timeSlot: string;
    repeat: string | null;
}

const startOfDay = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const addDays = (date: Date, days: number) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export function occursOn(window: MaintenanceWindow, day: Date) {
    const first = startOfDay(new Date(window.date));
    const date = startOfDay(day);
    if (date < first) return false;
    switch (window.repeat) {
        case "daily":
            return true;
        case "weekly":
            return date.getDay() === first.getDay();
        case "monthly":
            // Work planned for the 31st skips shorter months.
            return date.getDate() === first.getDate();
        default:
            return date.getTime() === first.getTime();
    }
}

/** When its slot starts and ends on the given day. */
function slotOn({ timeSlot }: MaintenanceWindow, day: Date) {
    const [start, end] = timeSlot.split(" - ").map((time) => parseInt(time));
    const at = (hour: number) =>
        new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour);
    // The last slot of the day ends at 00:00, which is the next day.
    return { start: at(start), end: at(end || 24) };
}

/** The slot that is running or comes next, or null when it is over. */
export function nextSlot(window: MaintenanceWindow, now = new Date()) {
    const first = new Date(window.date);
    const from = first > now ? first : now;
    // The longest wait is from one 31st to another, across a short month.
    for (let days = 0; days <= 62; days++) {
        const day = addDays(from, days);
        if (!occursOn(window, day)) continue;
        const slot = slotOn(window, day);
        if (slot.end > now) return slot;
    }
    return null;
}

/** "02:00 - 04:00" as "02:00 to 04:00". */
export const formatSlot = (timeSlot: string) => timeSlot.replace(" - ", " to ");

export const formatRepeat = (repeat: string | null) =>
    repeat ? `Repeats ${repeat}` : "Once";
