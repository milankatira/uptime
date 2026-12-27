"use client";
import { Logo } from "@/components/logo";
import { useOpenIncidents } from "@/hooks/useOpenIncidents";
import { OrganizationSwitcher, UserButton, useUser } from "@clerk/nextjs";
import { SideNavigation } from "./navigation";
import { PhoneMenu } from "./phone-menu";

const switcher = {
    elements: {
        rootBox: "w-full",
        organizationSwitcherTrigger:
            "bg-background h-12 w-full justify-between rounded-lg border px-3",
    },
};

/** The menu beside each page, or behind a button on phones. */
export function Sidebar() {
    const { user } = useUser();
    const openIncidents = useOpenIncidents();

    return (
        <>
            <PhoneMenu openIncidents={openIncidents} />
            <aside className="bg-card sticky top-0 hidden h-dvh w-62 shrink-0 flex-col gap-4.5 overflow-y-auto border-r px-3.5 py-4.5 md:flex">
                <div className="px-2">
                    <Logo href="/dashboard" />
                </div>
                <div className="min-h-12">
                    <OrganizationSwitcher appearance={switcher} />
                </div>
                <SideNavigation openIncidents={openIncidents} />
                <div className="mt-auto flex items-center gap-3 px-2 pt-3 pb-1 text-sm">
                    <UserButton />
                    <span className="truncate">{user?.fullName}</span>
                </div>
            </aside>
        </>
    );
}
