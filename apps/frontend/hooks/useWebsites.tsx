"use client";
import { useApi } from "@/lib/api";
import { useState } from "react";

interface Website {
    interval: number;
    id: string;
    url: string;
    uptimePercentage: number;
    ticks: {
        id: string;
        createdAt: string;
        status: string;
        latency: number;
    }[];
}

export function useWebsites() {
    const api = useApi();
    const [websites, setWebsites] = useState<Website[]>([]);

    async function refreshWebsites() {
        const response = await api.get("/websites");
        setWebsites(response.websites);
    }

    return { websites, refreshWebsites };
}
