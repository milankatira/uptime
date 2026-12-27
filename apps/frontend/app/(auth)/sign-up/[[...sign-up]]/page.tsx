import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import { plainForm } from "../../clerk-form";

export const metadata: Metadata = { title: "Create an account | Uptime" };

export default function SignUpPage() {
    return <SignUp appearance={plainForm} />;
}
