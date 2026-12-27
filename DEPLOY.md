# Deploying for free

| Part | Host |
| --- | --- |
| Frontend | Vercel (`apps/frontend`) |
| API and uptime checks | Render, one free web service (`apps/api`) |
| Postgres | Neon |
| Alert emails | Resend |
| Keeping Render awake | UptimeRobot |

## 1. Database (Neon)

Create a project in Singapore and copy the **direct** connection string (the host without `-pooler`). Create the tables from your machine:

```sh
cd apps/api
npm install
npm run build
DATABASE_URL="postgresql://..." npx prisma db push
```

If the database already has data, read any warning before accepting it. When a change touches `prisma/schema.prisma`, run the last command again **before** deploying the API.

## 2. Email (Resend)

Verify `milankatira.com` and create an API key. Gmail SMTP does not work here, because Render's free plan blocks the SMTP ports.

## 3. API (Render)

Choose **New > Blueprint** and pick this repo. `render.yaml` sets everything up and asks for:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Neon direct connection string |
| `CLERK_PEM_PUBLIC_KEY` | Clerk dashboard > API keys > JWKS public key |
| `RESEND_API_KEY` | From Resend |
| `RESEND_FROM_EMAIL` | An address on your verified domain |

Then add `api-uptime.milankatira.com` as a custom domain on the service. In Vercel DNS, point the existing `api-uptime` CNAME at the address Render gives you.

## 4. Keep it awake (UptimeRobot)

Render stops a free service after 15 minutes without a request, and checks stop with it. Add an HTTP monitor for `https://api-uptime.milankatira.com/health` every 5 minutes. One service running all month uses about 744 of Render's 750 free hours, so don't run a second free service in the same workspace.

## 5. Frontend (Vercel)

Keep the project's root directory as `apps/frontend`. Deploy the API first, then merge, so the live dashboard never points at a missing API. To connect Discord, add `https://uptime.milankatira.com/api/auth/callback/discord` as a redirect in the Discord app.

## 6. Check it

1. `curl https://api-uptime.milankatira.com/health` returns `{"status":"ok"}`.
2. Add a website that returns an error. An alert should arrive after two failed checks, about two minutes.

## Good to know

- Neon's free plan includes 100 compute hours a month, and an always-awake database uses about 180. Check results therefore stay in memory and are saved every 30 minutes (`SYNC_MINUTES`), when someone opens the dashboard, and when Render stops the service. A crash can lose up to 30 minutes of history, but never an incident that was already recorded.
- A job that has gone quiet alerts even if nobody opens the dashboard. Its deadline is kept in memory, and read again when the API starts.
- Leaving a dashboard open keeps the database awake.
- Run only one copy of the API. Two would check every site twice.
