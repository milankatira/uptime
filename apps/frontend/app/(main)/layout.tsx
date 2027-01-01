import { FoldButton } from "./fold-button";
import { Sidebar } from "./sidebar";
import { SignedIn } from "./signed-in";
import { NO_INDEX } from "@/lib/site";

export const metadata = { title: "Dashboard | Uptime", robots: NO_INDEX };

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <SignedIn>
            <div className="min-h-dvh md:flex">
                <a
                    href="#content"
                    className="bg-card sr-only z-30 rounded-full border px-4 py-2.5 text-sm focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
                >
                    Skip to content
                </a>
                <Sidebar />
                <main id="content" className="min-w-0 flex-1">
                    <div className="hidden h-14 items-center px-3 pt-3 md:flex">
                        <FoldButton />
                    </div>
                    {children}
                </main>
            </div>
        </SignedIn>
    );
}
