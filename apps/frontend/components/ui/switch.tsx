import { cn } from "@/lib/utils";

export function Switch({
    checked,
    onCheckedChange,
    ...props
}: Omit<React.ComponentProps<"button">, "onClick"> & {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onCheckedChange(!checked)}
            className={cn(
                "inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors focus-visible:rounded-full disabled:opacity-50",
                checked ? "bg-primary" : "bg-input",
            )}
            {...props}
        >
            <span
                className={cn(
                    "size-5 rounded-full bg-white shadow-sm transition-transform",
                    checked && "translate-x-5",
                )}
            />
        </button>
    );
}
