"use client";
import { Glass } from "@/components/glass";
import { Panel, Section } from "@/components/page";
import { useLoad } from "@/hooks/useLoad";
import { formatWeekday } from "@/lib/format";
import {
    formatRepeat,
    formatSlot,
    nextSlot,
    type MaintenanceWindow,
} from "@/lib/maintenance";
import { CalendarDays } from "lucide-react";
import Link from "next/link";

const SHOWN = 3;

/** The next planned maintenance. Empty until something is planned. */
export function ComingUp({ className }: { className?: string }) {
    const { data } = useLoad("maintenance", (api) =>
        api.get<{ windows: MaintenanceWindow[] }>("/maintenance-windows"),
    );
    const planned = (data?.windows ?? [])
        .flatMap((window) => {
            const slot = nextSlot(window);
            return slot ? { window, start: slot.start } : [];
        })
        .toSorted((a, b) => a.start.getTime() - b.start.getTime())
        .slice(0, SHOWN);
    if (!planned.length) return null;

    return (
        <div className={className}>
            <Section
                title="Coming up"
                actions={
                    <Link
                        href="/maintenance"
                        className="text-muted-foreground hover:text-foreground py-3 text-sm transition-colors"
                    >
                        Maintenance
                    </Link>
                }
            >
                <Glass>
                    <Panel as="ul">
                        {planned.map(({ window, start }) => (
                            <li
                                key={window.id}
                                className="flex items-center gap-4.5 px-4 py-[18px] sm:px-6"
                            >
                                <CalendarDays className="text-success size-[18px] shrink-0" />
                                <div>
                                    <p className="font-medium">
                                        {formatWeekday(start)},{" "}
                                        {formatSlot(window.timeSlot)}
                                    </p>
                                    <p className="text-muted-foreground mt-1 text-[13px]">
                                        {formatRepeat(window.repeat)}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </Panel>
                </Glass>
            </Section>
        </div>
    );
}
