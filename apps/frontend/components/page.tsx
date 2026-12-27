import { HistoryBars } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ArrowLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

/** The frame every signed-in page shares. */
export function Page({
    title,
    description,
    back,
    actions,
    children,
}: {
    title: React.ReactNode;
    description?: React.ReactNode;
    back?: { href: string; label: string };
    actions?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <div className="mx-auto flex w-full max-w-[1232px] flex-col gap-8 px-[clamp(18px,4vw,56px)] pt-6 pb-16 md:pt-10">
            <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
                <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-2.5">
                    {back && (
                        <Link
                            href={back.href}
                            className="text-muted-foreground hover:text-foreground group inline-flex min-h-11 items-center gap-2 self-start text-sm transition-colors"
                        >
                            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
                            {back.label}
                        </Link>
                    )}
                    <h1 className="text-[clamp(32px,3.4vw,44px)] leading-[1.08] font-semibold tracking-[-0.04em] [overflow-wrap:anywhere]">
                        {title}
                    </h1>
                    {description && (
                        <div className="text-muted-foreground max-w-[620px] leading-normal">
                            {description}
                        </div>
                    )}
                </div>
                {actions && (
                    <div className="flex flex-wrap gap-2.5">{actions}</div>
                )}
            </header>
            {children}
        </div>
    );
}

export function Section({
    title,
    description,
    actions,
    children,
}: {
    title: string;
    description?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <section className="flex min-w-0 flex-col gap-3">
            <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <div>
                    <h2 className="text-[21px] font-semibold tracking-[-0.025em]">
                        {title}
                    </h2>
                    {description && (
                        <p className="text-muted-foreground mt-1 text-[15px]">
                            {description}
                        </p>
                    )}
                </div>
                {actions}
            </div>
            {children}
        </section>
    );
}

/** A bordered surface. As a list, it puts a line between its rows. */
export function Panel({
    as: Element = "div",
    className,
    ...props
}: React.HTMLAttributes<HTMLElement> & { as?: "div" | "ul" | "ol" | "dl" }) {
    return (
        <Element
            className={cn(
                "bg-card min-w-0 rounded-xl border",
                Element === "ul" && "divide-y overflow-hidden",
                className,
            )}
            {...props}
        />
    );
}

/** A list row that opens a page. Children sit on the right. */
export function Row({
    href,
    title,
    meta,
    down = false,
    below,
    children,
}: {
    href: string;
    title: string;
    meta: React.ReactNode;
    /** Tints the row, for things that need attention. */
    down?: boolean;
    /** Sits below the title, across the row's text. */
    below?: React.ReactNode;
    children?: React.ReactNode;
}) {
    return (
        <li
            className={cn(
                "group hover:bg-accent/60 has-focus-visible:bg-accent/60 relative flex items-center gap-x-6 gap-y-3 px-4 py-4 transition-colors sm:px-6 sm:py-[18px]",
                down && "bg-destructive-soft",
            )}
        >
            <div className="min-w-0 flex-[1_1_200px]">
                <Link
                    href={href}
                    className="line-clamp-2 font-medium break-words after:absolute after:inset-0 sm:line-clamp-1"
                >
                    {title}
                </Link>
                <div className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[13px]">
                    {meta}
                </div>
                {below}
            </div>
            {children}
            <ChevronRight className="text-faint group-hover:text-foreground -mr-1 size-4 shrink-0 transition-[color,translate] group-hover:translate-x-0.5" />
        </li>
    );
}

/** A strip of headline numbers. */
export function Stats({ children }: { children: React.ReactNode }) {
    return (
        <Panel
            as="dl"
            className="bg-border grid grid-cols-2 gap-px overflow-hidden lg:grid-cols-4"
        >
            {children}
        </Panel>
    );
}

export function Stat({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-card px-4 py-5 sm:px-5 sm:py-[22px]">
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="mt-2 text-[clamp(22px,2.4vw,30px)] leading-[1.1] font-semibold tracking-[-0.04em] whitespace-nowrap tabular-nums">
                {children}
            </dd>
        </div>
    );
}

/** Placeholder rows that are the same height as a loaded list. */
export function LoadingRows({ rows = 3 }: { rows?: number }) {
    return (
        <Panel
            role="status"
            aria-label="Loading"
            // Quick loads finish before this shows, so pages do not flicker.
            className="animate-in fade-in fill-mode-backwards divide-y delay-200"
        >
            {Array.from({ length: rows }, (_, index) => (
                <div
                    key={index}
                    className="flex h-[83px] items-center gap-7 px-6"
                >
                    <div className="flex-1 space-y-2.5">
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-3 w-2/5" />
                    </div>
                    <Skeleton className="hidden h-6 flex-2 sm:block" />
                    <Skeleton className="h-4 w-12" />
                </div>
            ))}
        </Panel>
    );
}

export function Empty({
    title,
    children,
    action,
}: {
    title: string;
    children: React.ReactNode;
    action?: React.ReactNode;
}) {
    return (
        <Panel className="flex flex-col items-center px-6 py-16 text-center">
            <HistoryBars
                bars={[]}
                length={24}
                label=""
                className="mb-8 h-14 max-w-60 gap-1"
            />
            <h2 className="text-[21px] font-semibold tracking-[-0.025em]">
                {title}
            </h2>
            <p className="text-muted-foreground mt-2 max-w-sm text-[15px] leading-relaxed">
                {children}
            </p>
            {action && <div className="mt-6">{action}</div>}
        </Panel>
    );
}

export function LoadError({
    message,
    onRetry,
}: {
    message: string;
    onRetry: () => void;
}) {
    return (
        <Panel
            role="alert"
            className="border-destructive-line flex flex-wrap items-center justify-between gap-4 p-6"
        >
            <div>
                <p className="font-medium">This didn&apos;t load</p>
                <p className="text-muted-foreground mt-1 text-[15px]">{message}</p>
            </div>
            <Button variant="outline" onClick={onRetry}>
                Try again
            </Button>
        </Panel>
    );
}
