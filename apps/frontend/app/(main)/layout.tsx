import { Sidebar } from "./sidebar";
import { SignedIn } from "./signed-in";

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
                <main id="content" className="relative isolate min-w-0 flex-1">
                    {children}
                </main>
            </div>
        </SignedIn>
    );
}
