import { Feature } from "./feature";

export function ReportCard() {
    return (
        <Feature
            title="Report what a check can’t see"
            text="Open an incident yourself. Your channels hear about it right away."
            className="lg:col-span-2"
        >
            <div
                aria-hidden
                className="bg-background flex flex-col items-start gap-3.5 rounded-lg border p-[18px]"
            >
                <span className="text-muted-foreground text-[13px]">
                    What happened?
                </span>
                <span className="leading-snug">
                    Checkout is slow for some customers
                </span>
                <span className="bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-medium">
                    Report incident
                </span>
            </div>
        </Feature>
    );
}
