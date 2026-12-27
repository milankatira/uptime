"use client";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { OrganizationSwitcher, UserButton, useUser } from "@clerk/nextjs";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PhoneNavigation } from "./navigation";

/** The bar at the top of phones, and the full-screen menu it opens. */
export function PhoneMenu({ openIncidents }: { openIncidents: number }) {
    const { user } = useUser();
    const pathname = usePathname();
    // Remembers where it was opened, so going to another page closes it.
    const [openAt, setOpenAt] = useState<string | null>(null);
    const open = openAt === pathname;

    useEffect(() => {
        const page = document.getElementById("content");
        if (!open || !page) return;
        page.inert = true;
        document.body.style.overflow = "hidden";
        return () => {
            page.inert = false;
            document.body.style.overflow = "";
        };
    }, [open]);

    return (
        <header className="bg-background/80 sticky top-0 z-20 flex h-16 items-center justify-between border-b px-4.5 backdrop-blur-xl md:hidden">
            <Logo href="/dashboard" />
            <Sheet
                open={open}
                onOpenChange={(next) => setOpenAt(next ? pathname : null)}
                // Clerk opens its own menus outside this one, which a modal
                // sheet would block.
                modal={false}
            >
                <SheetTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Open menu"
                        className="text-foreground -mr-2"
                    >
                        <Menu className="size-[22px]" />
                    </Button>
                </SheetTrigger>
                <SheetContent
                    title="Menu"
                    onInteractOutside={(event) => event.preventDefault()}
                >
                    <div className="flex h-16 shrink-0 items-center justify-between px-4.5">
                        <Logo href="/dashboard" />
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Close menu"
                            className="text-foreground -mr-2"
                            onClick={() => setOpenAt(null)}
                        >
                            <X className="size-[22px]" />
                        </Button>
                    </div>
                    <PhoneNavigation openIncidents={openIncidents} />
                    <div className="mt-auto flex items-center gap-3 px-6 py-6 text-[15px]">
                        <UserButton />
                        <span className="min-w-0 flex-1 truncate">
                            {user?.fullName}
                        </span>
                        <OrganizationSwitcher />
                    </div>
                </SheetContent>
            </Sheet>
        </header>
    );
}
