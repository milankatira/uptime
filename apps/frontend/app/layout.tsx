import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { constructMetadata } from "@/config";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata = constructMetadata({
    title: "Uptime - Website Monitoring Platform",
    description:
        "Real-time website monitoring with uptime statistics, performance metrics, and instant outage alerts.",
});

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body>
                <ClerkProvider>
                    <ThemeProvider defaultTheme="dark" attribute="class">
                        <Toaster />
                        {children}
                    </ThemeProvider>
                </ClerkProvider>
            </body>
        </html>
    );
}
