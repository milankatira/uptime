import { NextRequest, NextResponse } from "next/server";

/** Finishes connecting Discord and hands the new webhook to /connections. */
export async function GET(req: NextRequest) {
    const { origin, searchParams } = req.nextUrl;
    const connections = new URL("/connections", origin);
    const code = searchParams.get("code");
    if (!code) return NextResponse.redirect(connections);

    const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        body: new URLSearchParams({
            client_id: process.env.DISCORD_CLIENT_ID!,
            client_secret: process.env.DISCORD_CLIENT_SECRET!,
            grant_type: "authorization_code",
            redirect_uri: `${origin}/api/auth/callback/discord`,
            code,
        }),
    });
    if (!tokenResponse.ok) {
        console.error("Discord OAuth failed:", tokenResponse.status);
        return new NextResponse("Could not connect Discord", { status: 502 });
    }
    const { access_token, webhook } = await tokenResponse.json();

    const guildsResponse = await fetch(
        "https://discord.com/api/users/@me/guilds",
        { headers: { Authorization: `Bearer ${access_token}` } },
    );
    const guilds: { id: string; name: string }[] = guildsResponse.ok
        ? await guildsResponse.json()
        : [];

    connections.search = new URLSearchParams({
        webhook_id: webhook.id,
        webhook_url: webhook.url,
        webhook_name: webhook.name,
        guild_id: webhook.guild_id,
        guild_name:
            guilds.find(({ id }) => id === webhook.guild_id)?.name ?? "",
        channel_id: webhook.channel_id,
    }).toString();
    return NextResponse.redirect(connections);
}
