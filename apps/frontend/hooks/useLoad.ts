"use client";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { useAuth } from "@clerk/nextjs";
import { useCallback, useEffect, useRef, useState } from "react";

type Api = ReturnType<typeof useApi>;

/** The last data for each page, so going back to one shows it at once. */
const loaded = new Map<string, unknown>();

/** Call after deleting something, so no page shows it from memory. */
export const forgetLoaded = () => loaded.clear();

/**
 * Loads data for a page once the user is known, and again when `key`, the user
 * or the organization changes, or the tab is reopened. Remembered or previous
 * data stays on screen meanwhile. `key` must name the data being loaded.
 * `refreshMs` repeats this, but only while the tab is visible.
 */
export function useLoad<T>(
    key: string,
    load: (api: Api) => Promise<T>,
    { refreshMs = 0 } = {},
) {
    const { isLoaded, userId, orgId } = useAuth();
    const api = useApi();
    const owner = `${userId} ${orgId}`;
    const memoryKey = `${owner} ${key}`;
    const [state, setState] = useState<{
        owner?: string;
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
            if (request !== lastRequest.current) return;
            loaded.set(memoryKey, data);
            setState({ owner, data });
        } catch (error) {
            if (request !== lastRequest.current) return;
            setState((previous) => ({
                owner,
                data: previous.owner === owner ? previous.data : undefined,
                error: errorMessage(error),
            }));
        }
    }, [api, owner, memoryKey]);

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
    }, [isLoaded, reload, refreshMs]);

    const current = state.owner === owner ? state : {};
    return {
        data: (loaded.get(memoryKey) as T | undefined) ?? current.data,
        error: current.error,
        reload,
    };
}
