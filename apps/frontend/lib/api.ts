"use client";
import { useAuth } from "@clerk/nextjs";
import { useMemo } from "react";
import { API_BACKEND_URL } from "@/config";

type Params = Record<string, string>;

/** Calls the backend as the signed-in user. Failed requests throw the server's message. */
export function useApi() {
    const { getToken, orgId } = useAuth();
    return useMemo(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        async function request<T = any>(
            method: string,
            path: string,
            body?: unknown,
        ): Promise<T> {
            const token = await getToken();
            const response = await fetch(`${API_BACKEND_URL}/api/v1${path}`, {
                method,
                headers: {
                    ...(body !== undefined && {
                        "Content-Type": "application/json",
                    }),
                    ...(token && { Authorization: `Bearer ${token}` }),
                    ...(orgId && { orgId }),
                },
                body: JSON.stringify(body),
            });
            const data = await response.json().catch(() => null);
            if (!response.ok) {
                throw new Error(data?.error ?? "Something went wrong");
            }
            return data;
        }

        return {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            get: <T = any>(path: string, params?: Params) =>
                request<T>(
                    "GET",
                    params ? `${path}?${new URLSearchParams(params)}` : path,
                ),
            post: (path: string, body?: unknown) => request("POST", path, body),
            put: (path: string, body: unknown) => request("PUT", path, body),
            delete: (path: string, body?: unknown) =>
                request("DELETE", path, body),
        };
    }, [getToken, orgId]);
}
