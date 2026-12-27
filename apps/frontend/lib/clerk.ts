import type { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/themes";

type Props = React.ComponentProps<typeof ClerkProvider>;

/** Makes Clerk's screens look like ours. The shadcn theme uses our colors. */
export const appearance: Props["appearance"] = {
    theme: shadcn,
    variables: { borderRadius: "0.75rem" },
    elements: {
        cardBox: "rounded-xl border shadow-none",
        popoverBox: "rounded-xl border shadow-xl",
        formButtonPrimary: "h-11 rounded-full text-sm",
        formFieldInput: "h-12 rounded-lg text-[15px]",
        socialButtonsBlockButton: "h-11 rounded-full",
    },
};

export const localization: Props["localization"] = {
    signIn: {
        start: {
            title: "Welcome back",
            subtitle: "Sign in to see how your sites are doing.",
        },
    },
    signUp: {
        start: {
            title: "Start for free",
            subtitle: "Create an account and add your first website.",
        },
    },
};
