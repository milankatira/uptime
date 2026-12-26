"use client";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { useAuth } from "@clerk/nextjs";
import { useCallback, useEffect, useRef, useState } from "react";

type Api = ReturnType<typeof useApi>;

/**
 * Loads data for a page once the user is known, and again when `key` or the
 * organization changes or the tab is reopened. Old data stays on screen while
 * new data loads. `refreshMs` repeats this, but only while the tab is visible.
 */
export function useLoad<T>(
    load: (api: Api) => Promise<T>,
    { key = "", refreshMs = 0 } = {},
) {
    const { isLoaded, orgId } = useAuth();
    const api = useApi();
    const [state, setState] = useState<{
        orgId?: string | null;
        data?: T;
        error?: string;
    }>({});

    const latestLoad = useRef(load);
    useEffect(() => {
        latestLoad.current = load;
    });

    const lastRequest = useRef(0);
    const reload = useCallback(async () => {
        const request = ++lastRequest.current;
        try {
            const data = await latestLoad.current(api);
            if (request === lastRequest.current) setState({ orgId, data });
        } catch (error) {
            if (request !== lastRequest.current) return;
            setState((previous) => ({
                orgId,
                data: previous.orgId === orgId ? previous.data : undefined,
                error: errorMessage(error),
            }));
        }
    }, [api, orgId]);

    useEffect(() => {
        if (!isLoaded) return;
        void reload();
        const reloadIfVisible = () => {
            if (!document.hidden) void reload();
        };
        document.addEventListener("visibilitychange", reloadIfVisible);
        const timer = refreshMs
            ? setInterval(reloadIfVisible, refreshMs)
            : undefined;
        return () => {
            document.removeEventListener("visibilitychange", reloadIfVisible);
            clearInterval(timer);
        };
    }, [isLoaded, reload, key, refreshMs]);

    const current = state.orgId === orgId ? state : {};
    return { data: current.data, error: current.error, reload };
}
