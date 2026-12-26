# Uptime

Checks your websites, records their response times, and alerts you by email, Slack or Discord when one goes down.

| Folder | What it is |
| --- | --- |
| `apps/frontend` | Next.js dashboard, landing page and public status pages |
| `apps/api` | Node.js API, which also runs the uptime checks |

The two apps are independent. Each has its own `package.json`.

## Run it locally

You need Node 24 and a Postgres database.

```sh
cd apps/api
cp .env.example .env    # fill in the values
npm install
npm run build           # generates the database client
npm run db:push         # creates the tables
npm run dev             # http://localhost:8080
```

```sh
cd apps/frontend
npm install
npm run dev             # http://localhost:3000
```

The frontend needs these in `apps/frontend/.env.local`:

```sh
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
NEXT_PUBLIC_API_URL="http://localhost:8080"
```

To deploy, see [DEPLOY.md](DEPLOY.md).
