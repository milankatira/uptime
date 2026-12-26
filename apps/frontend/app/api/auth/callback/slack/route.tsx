import { NextRequest, NextResponse } from "next/server";

/** Finishes connecting Slack and hands the bot token to /connections. */
export async function GET(req: NextRequest) {
    const { origin, searchParams } = req.nextUrl;
    const code = searchParams.get("code");
    if (!code) return new NextResponse("Code not provided", { status: 400 });

    const response = await fetch("https://slack.com/api/oauth.v2.access", {
        method: "POST",
        body: new URLSearchParams({
            code,
            client_id: process.env.SLACK_CLIENT_ID!,
            client_secret: process.env.SLACK_CLIENT_SECRET!,
            redirect_uri: process.env.SLACK_REDIRECT_URI!,
        }),
    });
    const data = await response.json();
    if (!data.ok) {
        console.error("Slack OAuth failed:", data.error);
        return new NextResponse("Could not connect Slack", { status: 502 });
    }

    const connections = new URL("/connections", origin);
    connections.search = new URLSearchParams({
        app_id: data.app_id,
        authed_user_id: data.authed_user.id,
        authed_user_token: data.authed_user.access_token ?? "",
        slack_access_token: data.access_token,
        bot_user_id: data.bot_user_id,
        team_id: data.team.id,
        team_name: data.team.name,
    }).toString();
    return NextResponse.redirect(connections);
}
