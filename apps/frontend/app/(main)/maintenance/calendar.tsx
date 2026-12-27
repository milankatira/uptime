"use client";
import { Panel } from "@/components/page";
import { Button } from "@/components/ui/button";
import {
    addDays,
    formatSlot,
    occursOn,
    type MaintenanceWindow,
} from "@/lib/maintenance";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** One month, with planned work marked on its days. */
export function Calendar({ windows }: { windows: MaintenanceWindow[] }) {
    const [today] = useState(() => new Date());
    const [month, setMonth] = useState(
        () => new Date(today.getFullYear(), today.getMonth(), 1),
    );
    const move = (months: number) =>
        setMonth(new Date(month.getFullYear(), month.getMonth() + months, 1));

    const emptyDays = (month.getDay() + 6) % 7;
    const length = new Date(
        month.getFullYear(),
        month.getMonth() + 1,
        0,
    ).getDate();
    const days = Array.from({ length }, (_, index) => addDays(month, index));

    return (
        <Panel className="flex flex-col gap-4 p-3 sm:p-5.5">
            <div className="flex items-center justify-between pl-1">
                <h2
                    aria-live="polite"
                    className="text-[21px] font-semibold tracking-[-0.025em]"
                >
                    {month.toLocaleDateString("en", {
                        month: "long",
                        year: "numeric",
                    })}
                </h2>
                <div className="flex">
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Previous month"
                        onClick={() => move(-1)}
                    >
                        <ChevronLeft className="size-[18px]" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Next month"
                        onClick={() => move(1)}
                    >
                        <ChevronRight className="size-[18px]" />
                    </Button>
                </div>
            </div>
            <div>
                <div
                    aria-hidden
                    className="text-muted-foreground mb-1.5 grid grid-cols-7 gap-1 text-[13px] sm:gap-1.5 sm:text-sm"
                >
                    {WEEKDAYS.map((day) => (
                        <span key={day} className="px-1 sm:px-2">
                            {day}
                        </span>
                    ))}
                </div>
                <ol
                    key={month.getTime()}
                    className="animate-in fade-in grid grid-cols-7 gap-1 text-sm duration-300 sm:gap-1.5"
                >
                    {days.map((day, index) => (
                        <Day
                            key={index}
                            day={day}
                            today={day.toDateString() === today.toDateString()}
                            planned={windows.filter((window) =>
                                occursOn(window, day),
                            )}
                            // The first day sits under its weekday.
                            column={index === 0 ? emptyDays + 1 : undefined}
                        />
                    ))}
                </ol>
            </div>
        </Panel>
    );
}

function Day({
    day,
    today,
    planned,
    column,
}: {
    day: Date;
    today: boolean;
    planned: MaintenanceWindow[];
    column?: number;
}) {
    const times = planned.map(({ timeSlot }) => timeSlot).sort();
    return (
        <li
            style={{ gridColumnStart: column }}
            title={times.map(formatSlot).join(", ") || undefined}
            className={cn(
                "flex min-h-15 flex-col justify-between rounded-[10px] border p-1.5 tabular-nums sm:min-h-18.5 sm:p-2",
                times.length > 0 && "border-success bg-success-soft",
            )}
        >
            <span
                aria-current={today ? "date" : undefined}
                className={cn(
                    "self-start",
                    today &&
                        "bg-foreground text-background -mt-0.5 -ml-0.5 min-w-6 rounded-full px-1 text-center leading-6 font-medium",
                )}
            >
                {day.getDate()}
            </span>
            {times.length > 0 && (
                <span className="text-success text-[11px] tracking-tight sm:text-[13px] sm:tracking-normal">
                    {times[0].slice(0, 5)}
                    {times.length > 1 && (
                        <span className="hidden sm:inline">
                            {" "}
                            +{times.length - 1}
                        </span>
                    )}
                </span>
            )}
        </li>
    );
}
