"use client";
import { Empty, LoadingRows, Page } from "@/components/page";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/errors";
import { useClerk, useOrganization } from "@clerk/nextjs";
import { toast } from "sonner";
import { InviteForm } from "./invite-form";
import { TeamTable } from "./team-table";

export default function TeamPage() {
    const { isLoaded, organization, membership } = useOrganization();
    const { openOrganizationProfile } = useClerk();
    return (
        <Page
            title="Team"
            description="Everyone here can see and change this organization's websites, jobs and incidents. Alerts go to whoever added them."
            actions={
                organization && (
                    <Button
                        variant="outline"
                        onClick={() => openOrganizationProfile()}
                    >
                        Manage organization
                    </Button>
                )
            }
        >
            {!isLoaded ? (
                <LoadingRows />
            ) : organization ? (
                <Team admin={membership?.role === "org:admin"} />
            ) : (
                <Empty title="No organization selected">
                    Choose or create one with the switcher in the menu.
                </Empty>
            )}
        </Page>
    );
}

function Team({ admin }: { admin: boolean }) {
    const { organization, memberships, invitations } = useOrganization({
        memberships: { infinite: true },
        // Only admins may see who has been invited.
        invitations: admin
            ? { infinite: true, status: ["pending"] }
            : undefined,
    });

    async function revoke(cancel: () => Promise<unknown>) {
        try {
            await cancel();
            await invitations?.revalidate?.();
            toast.success("Invite cancelled");
        } catch (error) {
            toast.error(errorMessage(error));
        }
    }

    if (!memberships?.data) return <LoadingRows />;
    const people = [
        ...memberships.data.map(({ id, role, publicUserData: user }) => ({
            id,
            role,
            name: [user?.firstName, user?.lastName].filter(Boolean).join(" "),
            email: user?.identifier ?? "",
            invited: false,
        })),
        ...(invitations?.data ?? []).map((invite) => ({
            id: invite.id,
            role: invite.role,
            name: "",
            email: invite.emailAddress,
            invited: true,
            onRevoke: () => revoke(() => invite.revoke()),
        })),
    ];
    const more = [memberships, invitations].filter((list) => list?.hasNextPage);

    return (
        <>
            {admin && (
                <InviteForm
                    onInvite={async (emailAddress, role) => {
                        await organization?.inviteMember({
                            emailAddress,
                            role,
                        });
                        await invitations?.revalidate?.();
                    }}
                />
            )}
            <TeamTable people={people} />
            {more.length > 0 && (
                <Button
                    variant="outline"
                    className="self-center"
                    onClick={() => more.forEach((list) => list?.fetchNext?.())}
                >
                    Show more
                </Button>
            )}
        </>
    );
}
