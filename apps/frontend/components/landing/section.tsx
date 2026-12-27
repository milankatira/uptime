import { Italic } from "@/components/italic";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

export function LandingSection({
    className,
    ...props
}: React.ComponentProps<"section">) {
    return (
        <section
            className={cn(
                // Leaves room for the floating header above a linked section.
                "mx-auto max-w-[1200px] scroll-mt-24 px-6 pt-24 sm:pt-[150px]",
                className,
            )}
            {...props}
        />
    );
}

export function LandingHeading({
    title,
    italic,
}: {
    title: string;
    italic?: string;
}) {
    return (
        <h2 className="text-[clamp(34px,4.6vw,60px)] leading-[1.04] font-semibold tracking-[-0.04em]">
            {title}
            {italic && (
                <>
                    {" "}
                    <Italic className="text-[1.08em] tracking-[-0.02em]">
                        {italic}
                    </Italic>
                </>
            )}
        </h2>
    );
}

/** A section's heading, with a sentence about it on the right. */
export function LandingIntro({
    children,
    ...heading
}: React.ComponentProps<typeof LandingHeading> & {
    children?: React.ReactNode;
}) {
    return (
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-6 sm:mb-13">
            <div className="max-w-[700px] flex-[1_1_300px]">
                <LandingHeading {...heading} />
            </div>
            {children && (
                <p className="text-muted-foreground max-w-[380px] text-[17px] leading-[1.55] text-pretty">
                    {children}
                </p>
            )}
        </Reveal>
    );
}
