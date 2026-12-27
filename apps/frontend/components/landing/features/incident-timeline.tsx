import { cn } from "@/lib/utils";
import { Feature } from "./feature";

const ENTRIES = [
    { text: "Website down: HTTP 503", time: "12:05", dot: "bg-destructive" },
    { text: "Acknowledged", time: "12:09", dot: "bg-warning" },
    { text: "“Bad deploy. Rolling back.”", time: "12:11", dot: "bg-faint" },
    { text: "Back up", time: "12:16", dot: "bg-success" },
];

export function IncidentTimeline() {
    return (
        <Feature
            title="One timeline per incident"
            text="What broke, who took it and what they found, in order."
            className="lg:col-span-3"
        >
            <ol>
                {ENTRIES.map(({ text, time, dot }) => (
                    <li
                        key={time}
                        className="group relative flex gap-3.5 pb-5 text-[15px] last:pb-0"
                    >
                        <span className="bg-border absolute top-5 bottom-0 left-[4.5px] w-px group-last:hidden" />
                        <span
                            className={cn(
                                "mt-1.5 size-2.5 shrink-0 rounded-full",
                                dot,
                            )}
                        />
                        <span className="flex-1">{text}</span>
                        <span className="text-faint text-sm tabular-nums">
                            {time}
                        </span>
                    </li>
                ))}
            </ol>
        </Feature>
    );
}
