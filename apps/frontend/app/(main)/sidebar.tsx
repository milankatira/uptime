"use client";
import { TooltipProvider } from "@/components/ui/tooltip";
import { toggleFolded } from "@/hooks/useFolded";
import { useOpenIncidents } from "@/hooks/useOpenIncidents";
import { OrganizationRow, UserRow } from "./account-rows";
import { SideNavigation } from "./navigation";
import { PhoneMenu } from "./phone-menu";

/** The menu beside each page, or behind a button on phones. */
export function Sidebar() {
    const openIncidents = useOpenIncidents();

    return (
        <TooltipProvider delayDuration={0} disableHoverableContent>
            <PhoneMenu openIncidents={openIncidents} />
            <aside className="bg-card folded:w-[73px] sticky top-0 z-10 hidden h-dvh w-64 shrink-0 border-r transition-[width] duration-200 ease-out motion-reduce:transition-none md:block">
                <div className="flex h-full flex-col gap-6 overflow-x-hidden overflow-y-auto px-3.5 py-3.5 [scrollbar-width:none]">
                    <OrganizationRow />
                    <SideNavigation openIncidents={openIncidents} />
                    <div className="mt-auto">
                        <UserRow />
                    </div>
                </div>
                {/* The menu's edge also folds it, for people using a mouse. */}
                <div
                    aria-hidden
                    onClick={toggleFolded}
                    className="hover:after:bg-faint folded:cursor-e-resize absolute inset-y-0 -right-2 w-4 cursor-w-resize after:absolute after:inset-y-0 after:left-[7px] after:w-0.5 after:transition-colors"
                />
            </aside>
        </TooltipProvider>
    );
}
