import { cn } from "@/lib/utils";

/** A row of options where one is always selected. */
export function Segmented<T extends string>({
    label,
    options,
    value,
    onChange,
}: {
    label: string;
    options: readonly { value: T; label: string }[];
    value: T | undefined;
    onChange: (value: T) => void;
}) {
    return (
        <div
            role="group"
            aria-label={label}
            className="bg-muted inline-flex self-start rounded-md p-1"
        >
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={value === option.value}
                    onClick={() => onChange(option.value)}
                    className={cn(
                        "text-muted-foreground hover:text-foreground rounded-sm px-3 py-1.5 text-sm transition-colors",
                        value === option.value &&
                            "bg-card text-foreground shadow-xs",
                    )}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}
