"use client";
import { Empty, LoadingRows, Page } from "@/components/page";
import { OrganizationProfile, useAuth } from "@clerk/nextjs";

export default function TeamPage() {
    const { isLoaded, orgId } = useAuth();
    return (
        <Page
            title="Team"
            description="Invite people to your organization and manage their roles."
        >
            {!isLoaded ? (
                <LoadingRows />
            ) : orgId ? (
                <OrganizationProfile
                    routing="hash"
                    appearance={{
                        elements: {
                            rootBox: "w-full",
                            cardBox: "w-full shadow-none border",
                        },
                    }}
                />
            ) : (
                <Empty title="No organization selected">
                    Choose or create one with the switcher in the menu.
                </Empty>
            )}
        </Page>
    );
}
