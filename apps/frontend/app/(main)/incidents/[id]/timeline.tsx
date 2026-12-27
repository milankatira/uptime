import { Panel } from "@/components/page";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface TimelineEntry {
    id: string;
    type: string;
    message: string;
    time: string;
}

/** The dot color for each kind of entry. */
function entryColor({ type, message }: TimelineEntry) {
    if (type === "comment") return "bg-faint";
    if (type === "resolved" || message.endsWith("Resolved"))
        return "bg-success";
    if (type === "status_change") return "bg-warning";
    return "bg-destructive";
}

/** What happened, oldest first. New entries slide in at the end. */
export function Timeline({ entries }: { entries: TimelineEntry[] }) {
    return (
        <Panel as="ol" className="p-6">
            {entries
                .toSorted((a, b) => a.time.localeCompare(b.time))
                .map((entry) => (
                    <li
                        key={entry.id}
                        className="group animate-in fade-in slide-in-from-top-1 relative flex gap-4.5 pb-6 duration-300 last:pb-0"
                    >
                        <span className="bg-border absolute top-6 bottom-0 left-[5px] w-px group-last:hidden" />
                        <span
                            className={cn(
                                "mt-[7px] size-[11px] shrink-0 rounded-full",
                                entryColor(entry),
                            )}
                        />
                        <div className="min-w-0">
                            <p className="leading-snug break-words whitespace-pre-wrap">
                                {entry.message}
                            </p>
                            <p className="text-muted-foreground mt-1 text-sm">
                                {entry.type === "comment" && "Comment, "}
                                {formatDateTime(entry.time)}
                            </p>
                        </div>
                    </li>
                ))}
        </Panel>
    );
}
