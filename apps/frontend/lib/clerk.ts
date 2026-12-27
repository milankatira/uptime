import type { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/themes";

type Props = React.ComponentProps<typeof ClerkProvider>;

/** Makes Clerk's screens look like ours. The shadcn theme uses our colors. */
export const appearance: Props["appearance"] = {
    theme: shadcn,
    // Puts Clerk's styles below Tailwind's, so the classes here win.
    cssLayerName: "components",
    variables: {
        borderRadius: "0.75rem",
        colorInput: "var(--background)",
    },
    // Hides the "Development mode" strip while the site uses development keys.
    options: { unsafe_disableDevelopmentModeWarnings: true },
    elements: {
        cardBox: "rounded-xl border shadow-none",
        popoverBox: "rounded-xl border shadow-xl",
        formButtonPrimary: "h-11 rounded-full text-sm",
        formFieldInput: "h-12 max-h-none rounded-lg text-[15px]",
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
