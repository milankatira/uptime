import { NO_INDEX } from "@/lib/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Connect a channel | Uptime",
    robots: NO_INDEX,
};

export default function IntegrationLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
