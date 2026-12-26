import React from "react";
import { resend } from "./resend";
import { sendEmail as sendViaSmtp } from "./send-via-nodemailer";

/**
 * Sends a React email through Resend's HTTP API when RESEND_API_KEY is set,
 * falling back to SMTP. Many free hosts block outbound SMTP ports.
 */
export async function sendEmail(
    to: string,
    subject: string,
    template: React.ComponentType<any>,
    props: any,
) {
    if (!resend) return sendViaSmtp(to, subject, template, props);

    const from = process.env.RESEND_FROM_EMAIL;
    if (!from) throw new Error("RESEND_FROM_EMAIL is not set");

    // Resend reports failures in the response instead of throwing.
    const { data, error } = await resend.emails.send({
        from,
        to,
        subject,
        react: React.createElement(template, props),
    });
    if (error) throw new Error(`Resend: ${error.message}`);
    return data;
}
