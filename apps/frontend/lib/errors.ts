/** What went wrong, in words. Clerk puts its own words in a list. */
export function errorMessage(error: unknown) {
    const [clerkError] =
        (error as { errors?: { longMessage?: string }[] } | null)?.errors ?? [];
    if (clerkError?.longMessage) return clerkError.longMessage;
    return error instanceof Error ? error.message : "Something went wrong";
}
