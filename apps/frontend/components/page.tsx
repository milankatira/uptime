import { Button } from "@/components/ui/button";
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
    children,
}: {
    href: string;
    title: string;
    meta: React.ReactNode;
    children?: React.ReactNode;
}) {
    return (
        <li className="group hover:bg-accent/40 focus-within:bg-accent/40 relative flex items-center gap-4 px-5 py-4 transition-colors first:rounded-t-xl last:rounded-b-xl sm:gap-6">
            <div className="min-w-0 flex-1">
                <Link
                    href={href}
                    className="line-clamp-2 font-medium break-words after:absolute sm:line-clamp-1 after:inset-0"
                >
                    {title}
                </Link>
                <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
                    {meta}
                </div>
            </div>
            {children}
            <ChevronRight className="text-muted-foreground/60 group-hover:text-foreground -mr-1 size-4 shrink-0 transition-[color,translate] group-hover:translate-x-0.5" />
        </li>
    );
}

/** A strip of headline numbers. Use an even number of `Stat`s. */
export function Stats({ children }: { children: React.ReactNode }) {
    return (
        <Panel
            as="dl"
            className="bg-border grid grid-cols-2 gap-px overflow-hidden sm:grid-cols-4"
        >
            {children}
        </Panel>
    );
}

export function Stat({
    label,
    children,
    note,
}: {
    label: string;
    children: React.ReactNode;
    note?: string;
}) {
    return (
        <div className="bg-card px-5 py-4">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="mt-1.5 text-xl font-medium tracking-tight tabular-nums">
                {children}
                {note && (
                    <span className="text-muted-foreground ml-1.5 text-sm font-normal tracking-normal">
                        {note}
                    </span>
                )}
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
                <div key={index} className="flex h-[73px] items-center px-5">
                    <div className="w-full animate-pulse space-y-2">
                        <div className="bg-muted h-4 w-1/3 rounded" />
                        <div className="bg-muted h-3 w-1/4 rounded" />
                    </div>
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
        <div className="rounded-lg border border-dashed px-6 py-14 text-center">
            <h2 className="text-lg font-medium">{title}</h2>
            <p className="text-muted-foreground mx-auto mt-2 max-w-sm text-sm leading-relaxed">
                {children}
            </p>
            {action && <div className="mt-5">{action}</div>}
        </div>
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
            className="flex flex-wrap items-center justify-between gap-4 p-5"
        >
            <div>
                <p className="font-medium">This didn&apos;t load</p>
                <p className="text-muted-foreground mt-1 text-sm">{message}</p>
            </div>
            <Button variant="outline" onClick={onRetry}>
                Try again
            </Button>
        </Panel>
    );
}
