import { Sidebar } from "./sidebar";

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-dvh md:flex">
            <a
                href="#content"
                className="bg-card sr-only z-30 rounded-md border px-3 py-2 text-sm focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
            >
                Skip to content
            </a>
            <Sidebar />
            <main id="content" className="min-w-0 flex-1">
                {children}
            </main>
        </div>
    );
}
