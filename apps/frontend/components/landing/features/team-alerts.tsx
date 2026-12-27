import { Avatar } from "@/components/avatar";
import { SlackIcon } from "@/components/brand-icons";
import { LogoMark } from "@/components/logo";
import { Feature } from "./feature";

const TEAM = ["Asha Patel", "Tom Weber", "Lina Noor"];

export function TeamAlerts() {
    return (
        <Feature
            title="Your whole team, one message"
            text="Send alerts to a channel you share, so everyone finds out together."
            className="lg:col-span-3"
        >
            <div className="bg-background flex flex-col gap-4 rounded-lg border p-[18px]">
                <p className="text-muted-foreground flex items-center gap-2 text-sm">
                    <SlackIcon className="size-4" /> #alerts
                </p>
                <div className="flex gap-3">
                    <span className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg">
                        <LogoMark className="size-6" />
                    </span>
                    <p className="text-[15px] leading-snug">
                        <b className="font-semibold">Uptime</b>
                        <br />
                        shop.example.com is down: HTTP 503
                    </p>
                </div>
                <div className="flex items-center gap-3 border-t pt-4">
                    <span className="flex -space-x-1.5">
                        {TEAM.map((name, index) => (
                            <Avatar
                                key={name}
                                name={name}
                                index={index}
                                className="ring-background size-9 text-xs ring-2"
                            />
                        ))}
                    </span>
                    <span className="text-muted-foreground text-sm">
                        Seen by Asha, Tom and Lina
                    </span>
                </div>
            </div>
        </Feature>
    );
}
