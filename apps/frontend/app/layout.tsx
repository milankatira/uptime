import { Toaster } from "@/components/ui/sonner";
import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/themes";
import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const sourceSerif = Source_Serif_4({
    subsets: ["latin"],
    variable: "--font-source-serif",
});

const title = "Uptime: website monitoring and alerts";
const description =
    "Uptime checks your websites and tells you by email, Slack or Discord when one goes down.";

export const metadata: Metadata = {
    metadataBase: new URL("https://uptime.milankatira.com"),
    title,
    description,
    openGraph: { title, description, type: "website", siteName: "Uptime" },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html
            lang="en"
            className={`${inter.variable} ${sourceSerif.variable}`}
            suppressHydrationWarning
        >
            <body>
                {/* The shadcn theme makes Clerk's screens use our colors. */}
                <ClerkProvider appearance={{ theme: shadcn }}>
                    <ThemeProvider
                        attribute="class"
                        defaultTheme="system"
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
