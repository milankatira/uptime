"use client";
import { Logo } from "@/components/logo";
import { TooltipProvider } from "@/components/ui/tooltip";
import { toggleFolded, useFolded } from "@/hooks/useFolded";
import { useOpenIncidents } from "@/hooks/useOpenIncidents";
import { cn } from "@/lib/utils";
import { OrganizationSwitcher, UserButton, useUser } from "@clerk/nextjs";
import { PanelLeft } from "lucide-react";
import { useEffect } from "react";
import { FoldedTooltip, fades, SideNavigation } from "./navigation";
import { PhoneMenu } from "./phone-menu";

const switcher = {
    elements: {
        rootBox: "w-full",
        organizationSwitcherTrigger:
            "bg-background h-12 w-full justify-between rounded-lg border px-3 folded:justify-center folded:px-0",
        organizationPreviewTextContainer: "folded:hidden",
        organizationSwitcherTriggerIcon: "folded:hidden",
    },
};

/** The menu beside each page, or behind a button on phones. */
export function Sidebar() {
    const { user } = useUser();
    const openIncidents = useOpenIncidents();

    return (
        <TooltipProvider delayDuration={0}>
            <PhoneMenu openIncidents={openIncidents} />
            <aside className="bg-card folded:w-[73px] sticky top-0 z-10 hidden h-dvh w-62 shrink-0 border-r transition-[width] duration-200 ease-out motion-reduce:transition-none md:block">
                <div className="flex h-full flex-col gap-4.5 overflow-x-hidden overflow-y-auto px-3.5 py-4.5 [scrollbar-width:none]">
                    <div className="px-2">
                        <Logo href="/dashboard" nameClassName={fades} />
                    </div>
                    <div className="min-h-12">
                        <OrganizationSwitcher appearance={switcher} />
                    </div>
                    <SideNavigation openIncidents={openIncidents} />
                    <div className="mt-auto flex flex-col gap-2 pt-3">
                        <FoldButton />
                        <div className="flex items-center gap-3 px-2 pb-1 text-sm">
                            <span className="flex shrink-0">
                                <UserButton />
                            </span>
                            <span className={cn("truncate", fades)}>
                                {user?.fullName}
                            </span>
                        </div>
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

/** Folds the menu down to its icons, and back. Also on ⌘B or Ctrl+B. */
function FoldButton() {
    const folded = useFolded();

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (
                event.key.toLowerCase() !== "b" ||
                !(event.metaKey || event.ctrlKey) ||
                event.shiftKey ||
                event.altKey
            )
                return;
            event.preventDefault();
            toggleFolded();
        }
        addEventListener("keydown", onKeyDown);
        return () => removeEventListener("keydown", onKeyDown);
    }, []);

    return (
        <FoldedTooltip label="Expand menu">
            <button
                type="button"
                onClick={toggleFolded}
                aria-expanded={!folded}
                aria-keyshortcuts="Meta+B Control+B"
                className="text-muted-foreground hover:bg-accent/60 hover:text-foreground flex min-h-11 items-center gap-3 rounded-[10px] px-[13.5px] text-left text-[15px] transition-colors"
            >
                <PanelLeft className="size-[17px] shrink-0" />
                <span className={cn("whitespace-nowrap", fades)}>
                    {folded ? "Expand menu" : "Collapse menu"}
                </span>
            </button>
        </FoldedTooltip>
    );
}
