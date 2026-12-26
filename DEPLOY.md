# Deploying for free

| Part | Host |
| --- | --- |
| Frontend | Vercel (`apps/frontend`) |
| API and worker | Northflank, two services from the same `Dockerfile` |
| Redis | Northflank addon |
| Postgres | Neon |

## 1. Postgres (Neon)

Create a project in Singapore and copy the **direct** connection string (host without `-pooler`). Add `&connect_timeout=15` so a sleeping database has time to wake. Create the tables from your machine:

```sh
cd packages/db
DATABASE_URL="postgresql://..." npx prisma db push
```

If the database already has data, read any warning before accepting it.

### Staying inside Neon's free compute

Neon sleeps after 5 idle minutes, and the free plan includes 100 CU-hours a month. An always-awake 0.25 CU database uses about 180. The worker therefore keeps check results in Redis and saves them every `SYNC_MINUTES`. The database also wakes when a site goes down or recovers, when someone opens the dashboard or a status page, and on every heartbeat ping. Leaving a dashboard open, or pinging heartbeats more often than every 5 minutes, keeps it awake.

## 2. Northflank

Create a project in the Asia Southeast region, a Redis addon with TLS off, and two services built from this repo's `/Dockerfile` (build context `/`):

| Service | Command | Port |
| --- | --- | --- |
| `api` | image default (`bun run index.ts`) | 8080, public HTTP, health check `/health` |
| `worker` | override with `bun run validator.ts` | none |

Run exactly one worker instance.

Give both services the same environment variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Neon direct connection string |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD` | From the Redis addon |
| `CLERK_PEM_PUBLIC_KEY` | Clerk dashboard, JWKS public key |
| `CLERK_AUTHORIZED_PARTIES` | `https://uptime.milankatira.com` |
| `FRONTEND_URL`, `FRONTEND_BASE_URL` | `https://uptime.milankatira.com` |
| `SMTP_HOST`, `SMTP_PORT` | `smtp.gmail.com`, `465` |
| `SMTP_USER`, `SMTP_FROM_EMAIL` | Your Gmail address |
| `SMTP_PASSWORD` | A Google [app password](https://myaccount.google.com/apppasswords), not your normal password. Store it as a secret |
| `TICK_RETENTION_DAYS` | Optional, default `30` |
| `SYNC_MINUTES` | Optional, default `30` |

To send through Resend instead, set `RESEND_API_KEY` and `RESEND_FROM_EMAIL`. Resend is used whenever its key is present.

## 3. DNS

Add `api-uptime.milankatira.com` as a custom domain on the `api` service. In Vercel DNS, replace the existing `api-uptime` CNAME (`ghs.googlehosted.com`) with the target Northflank gives you.

## 4. Frontend (Vercel)

Deploy the API first, then merge this branch so Vercel deploys the matching dashboard. For real users, switch Clerk to a production instance and update its keys in Vercel and Northflank.

## 5. Check it

1. `curl https://api-uptime.milankatira.com/health` returns `{"status":"ok"}`.
2. Add a website that returns an error. An alert should arrive after two failed checks, about two minutes.
