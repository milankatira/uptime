# Deploying for free

| Part | Host |
| --- | --- |
| Frontend | Vercel (`apps/frontend`) |
| API and worker | Northflank, two services from the same `Dockerfile` |
| Redis | Northflank addon |
| Postgres | Supabase |

## 1. Postgres (Supabase)

Create a project and copy the **Session pooler** connection string. Create the tables from your machine:

```sh
cd packages/db
DATABASE_URL="postgresql://..." npx prisma db push
```

If the database already has data, read any warning before accepting it.

## 2. Northflank

Create a project, a Redis addon, and two services built from this repo's `/Dockerfile` (build context `/`):

| Service | Command | Port |
| --- | --- | --- |
| `api` | image default (`bun run index.ts`) | 8080, public HTTP, health check `/health` |
| `worker` | override with `bun run validator.ts` | none |

Run exactly one worker instance.

Give both services the same environment variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Supabase session pooler string |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD` | From the Redis addon, with TLS off |
| `CLERK_PEM_PUBLIC_KEY` | Clerk dashboard, JWKS public key |
| `CLERK_AUTHORIZED_PARTIES` | `https://uptime.milankatira.com` |
| `FRONTEND_URL`, `FRONTEND_BASE_URL` | `https://uptime.milankatira.com` |
| `RESEND_API_KEY` | From Resend |
| `RESEND_FROM_EMAIL` | An address on a domain verified in Resend |
| `TICK_RETENTION_DAYS` | Optional, default `30` |

## 3. DNS

Add `api-uptime.milankatira.com` as a custom domain on the `api` service. In Vercel DNS, replace the existing `api-uptime` CNAME (`ghs.googlehosted.com`) with the target Northflank gives you.

## 4. Frontend (Vercel)

Deploy the API first, then merge this branch so Vercel deploys the matching dashboard. For real users, switch Clerk to a production instance and update its keys in Vercel and Northflank.

## 5. Check it

1. `curl https://api-uptime.milankatira.com/health` returns `{"status":"ok"}`.
2. Add a website that returns an error. An alert should arrive after two failed checks, about two minutes.
