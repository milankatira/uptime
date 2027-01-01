import { Toaster } from "@/components/ui/sonner";
import { appearance, localization } from "@/lib/clerk";
import { ClerkProvider } from "@clerk/nextjs";
import { RESTORE_CHOICES } from "@/lib/saved-choices";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";
import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({
    subsets: ["latin"],
    variable: "--font-geist-mono",
    // Only code samples use it, so it shouldn't compete with the page.
    preload: false,
});
const instrumentSerif = Instrument_Serif({
    subsets: ["latin"],
    weight: "400",
    style: "italic",
    variable: "--font-instrument-serif",
});

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    applicationName: "Uptime",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html
            lang="en"
            className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
            suppressHydrationWarning
        >
            <body>
                <script dangerouslySetInnerHTML={{ __html: RESTORE_CHOICES }} />
                <ClerkProvider
                    appearance={appearance}
                    localization={localization}
                    signInUrl="/sign-in"
                    signUpUrl="/sign-up"
                    signInFallbackRedirectUrl="/dashboard"
                    signUpFallbackRedirectUrl="/dashboard"
                    afterSignOutUrl="/"
                >
                    <ThemeProvider
                        attribute="class"
                        defaultTheme="dark"
                        disableTransitionOnChange
                    >
                        {children}
                        <Toaster />
                    </ThemeProvider>
                </ClerkProvider>
            </body>
        </html>
    );
}
