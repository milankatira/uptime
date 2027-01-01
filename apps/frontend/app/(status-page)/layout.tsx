import { NO_INDEX } from "@/lib/site";
import type { Metadata } from "next";

/**
 * Status pages belong to the people who share their links, so search engines
 * leave them out.
 */
export const metadata: Metadata = {
    title: "Status page | Uptime",
    robots: NO_INDEX,
};

export default function StatusPageLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
