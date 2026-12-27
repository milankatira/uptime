"use client";
import { useLoad } from "@/hooks/useLoad";
import { useEffect } from "react";

const CHANGED = "incidents-changed";

/** Call after opening, resolving or deleting an incident. */
export const incidentsChanged = () => dispatchEvent(new Event(CHANGED));

/** How many incidents are open, for the menu. */
export function useOpenIncidents() {
    const { data, reload } = useLoad(
        "incidents",
        (api) => api.get<{ incidents: { status: string }[] }>("/incidents"),
        { refreshMs: 60_000 },
    );
    useEffect(() => {
        addEventListener(CHANGED, reload);
        return () => removeEventListener(CHANGED, reload);
    }, [reload]);
    return (
        data?.incidents.filter(({ status }) => status !== "Resolved").length ??
        0
    );
}
