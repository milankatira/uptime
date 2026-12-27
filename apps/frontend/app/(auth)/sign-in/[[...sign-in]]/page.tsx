import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import { plainForm } from "../../clerk-form";

export const metadata: Metadata = { title: "Sign in | Uptime" };

export default function SignInPage() {
    return <SignIn appearance={plainForm} />;
}
