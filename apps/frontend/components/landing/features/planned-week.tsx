import { cn } from "@/lib/utils";
import { Feature } from "./feature";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const PLANNED = 2;

export function PlannedWeek() {
    return (
        <Feature
            title="Planned work on a calendar"
            text="Add a date and time once, or repeat it daily, weekly or monthly."
            className="lg:col-span-4"
        >
            <ol className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {DAYS.map((day, index) => {
                    const planned = index === PLANNED;
                    return (
                        <li
                            key={day}
                            className={cn(
                                "bg-background text-muted-foreground flex min-h-28 flex-col gap-2.5 rounded-lg border p-2 text-xs sm:px-2.5 sm:py-3 sm:text-sm",
                                planned && "border-success bg-success-soft",
                            )}
                        >
                            {day}
                            <span className="text-foreground text-lg font-medium sm:text-xl">
                                {index + 4}
                            </span>
                            {planned && (
                                <span className="text-success text-xs leading-tight sm:text-[13px]">
                                    02:00
                                    <span className="hidden sm:inline">
                                        {" "}
                                        to 04:00
                                    </span>
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </Feature>
    );
}
