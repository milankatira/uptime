"use client";
import { Avatar } from "@/components/avatar";
import { LogoMark } from "@/components/logo";
import { cn } from "@/lib/utils";
import {
    OrganizationSwitcher,
    UserButton,
    useOrganization,
    useUser,
} from "@clerk/nextjs";
import { ChevronsUpDown } from "lucide-react";
import { fades } from "./navigation";

/** Clerk's button covers the whole row unseen, so all of it opens the menu. */
const COVER = "absolute inset-0 size-full";
const TRIGGER = `${COVER} cursor-pointer opacity-0`;

const switcher = {
    elements: { rootBox: COVER, organizationSwitcherTrigger: TRIGGER },
};
const userButton = {
    elements: {
        rootBox: COVER,
        userButtonBox: COVER,
        userButtonTrigger: TRIGGER,
    },
};

/** The organization, at the top of the menu. */
export function OrganizationRow() {
    const { isLoaded, organization } = useOrganization();
    return (
        <AccountRow
            icon={
                <span className="bg-accent flex size-9 shrink-0 items-center justify-center rounded-[10px]">
                    <LogoMark className="size-6" />
                </span>
            }
            title={
                organization?.name ?? (isLoaded ? "Choose an organization" : "")
            }
            detail="Uptime"
        >
            <OrganizationSwitcher appearance={switcher} />
        </AccountRow>
    );
}

/** The person signed in, at the bottom of the menu. */
export function UserRow() {
    const { user } = useUser();
    const email = user?.primaryEmailAddress?.emailAddress ?? "";
    const name = user?.fullName || email;
    return (
        <AccountRow
            icon={
                user?.hasImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={user.imageUrl}
                        alt=""
                        className="size-9 shrink-0 rounded-full object-cover"
                    />
                ) : (
                    <Avatar name={name} className="size-9 text-[13px]" />
                )
            }
            title={name}
            detail={name === email ? "" : email}
        >
            <UserButton appearance={userButton} />
        </AccountRow>
    );
}

function AccountRow({
    icon,
    title,
    detail,
    children,
}: {
    icon: React.ReactNode;
    title: string;
    detail: string;
    children: React.ReactNode;
}) {
    return (
        <div className="hover:bg-accent/60 has-focus-visible:ring-ring/50 relative flex h-13 shrink-0 items-center gap-3 rounded-[10px] px-1 transition-colors has-focus-visible:ring-[3px]">
            {icon}
            <span
                aria-hidden
                className={cn("flex min-w-0 flex-1 items-center gap-2", fades)}
            >
                <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate text-[15px] font-medium">
                        {title}
                    </span>
                    <span className="text-muted-foreground block truncate text-[13px]">
                        {detail}
                    </span>
                </span>
                <ChevronsUpDown className="text-muted-foreground size-4 shrink-0" />
            </span>
            {children}
        </div>
    );
}
