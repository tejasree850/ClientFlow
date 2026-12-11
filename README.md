# ClientFlow

**Manage every customer. Never miss a follow-up.**

ClientFlow is a lightweight CRM for freelancers, consultants and small agencies that you run by talking to Claude. Claude does the thinking and writing on the customer's own Claude plan; ClientFlow stores the records, shows them on a dashboard, tracks follow-ups and keeps everything available after the chat ends. **There is no AI inside ClientFlow** — no OpenAI, Anthropic, Gemini or other model SDKs or keys.

---

## The problem

Freelancers and small agencies juggle leads across WhatsApp, email, LinkedIn and calls. Real CRMs (Salesforce, HubSpot) are too heavy, so leads live in notebooks and spreadsheets and follow-ups get forgotten. Meanwhile, they already use Claude all day to draft proposals and emails.

Claude alone can't fix this: it forgets between chats, has no shared screen to look at, can't show what's overdue tomorrow morning and doesn't let a teammate edit the same record. ClientFlow is that missing memory and screen.

## How it works

```
You ──"Add ABC Technologies, follow up Monday"──▶ Claude (your plan pays)
                                                     │  MCP tool call: create_customer
                                                     ▼
                         ClientFlow server (Express) ──▶ MongoDB Atlas
                                                     ▲
You open ClientFlow in a browser, see the record, ───┘  REST API (same service, same model)
change status to Converted, mark follow-up done
```

- The **REST API** (used by the React app) and the **MCP server** (used by Claude) run in the same Node process and call the same service layer (`server/src/services/customerService.js`) with the same Mongoose models and the same validation rules. Anything Claude does is visible on the website and vice versa.
- Every change is written to an activity log with its source (`web` or `claude`), so the UI marks Claude's work "via Claude".

## Features

- **Dashboard:** total, new, interested and converted customers; pending and overdue follow-ups; a pipeline bar by status; the next follow-ups due; recent activity.
- **Customers:** create, view, edit and delete (with confirmation); search across name, email, company, phone and service; filter by status; sort by newest, oldest, name, follow-up date or last updated; pagination.
- **Customer fields:** name, email, phone, company, service interested in, status (New, Contacted, Interested, Converted, Not Interested), follow-up date, notes, created and updated timestamps.
- **Follow-ups:** overdue, upcoming and completed tabs; mark done, reopen and reschedule. "Today" and "overdue" use the configured timezone (default Asia/Kolkata).
- **UX:** responsive layout with mobile navigation, toasts, loading skeletons, error states with retry, empty states, client-side and server-side validation, and focus-visible states. Lists refresh when the tab regains focus and every 15 seconds, so records Claude creates appear without a reload.
- **Connect Claude page** in the app, showing the MCP URL and example prompts.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, JavaScript, Tailwind CSS v4, React Router, lucide-react |
| Backend | Node.js 22, Express 4, REST |
| Database | MongoDB Atlas with Mongoose |
| MCP | Official `@modelcontextprotocol/sdk` (TypeScript SDK, used from Node), Streamable HTTP transport, stateless mode |
| Validation | zod (shared by REST and MCP schemas) |
| Hosting | Vercel (frontend), Render (API + MCP), MongoDB Atlas |

## Project structure

```
clientflow/
├── render.yaml                  Render blueprint for the backend
├── server/
│   ├── src/
│   │   ├── index.js             Entry: connect DB, start HTTP server
│   │   ├── app.js               Express app: security headers, CORS, /api, /mcp, errors
│   │   ├── mcp.js               MCP server, 6 tools, Streamable HTTP endpoint, optional key guard
│   │   ├── routes/api.js        REST routes
│   │   ├── services/
│   │   │   ├── customerService.js   All business logic (shared by REST + MCP)
│   │   │   └── validation.js        zod schemas
│   │   ├── models/Customer.js, Activity.js
│   │   ├── config.js, db.js, dates.js, errors.js
│   ├── scripts/seed.js          Sample data
│   ├── scripts/mcp-call.js      Call MCP tools from the terminal
│   └── test/e2e.test.js         REST + MCP end-to-end tests (real MongoDB, real MCP client)
└── client/
    ├── vercel.json              SPA rewrites
    └── src/
        ├── pages/               Dashboard, Customers, CustomerDetail, CustomerNew, CustomerEdit, FollowUps, Connect
        ├── components/          Layout, CustomerForm, ConfirmDialog, Toast, ui
        └── lib/                 api client, formatting, data hook
```

## Run locally

Requirements: Node.js 20+ and a MongoDB connection string (an Atlas free cluster, or a local `mongod`).

```bash
npm run install:all
cp server/.env.example server/.env       # set MONGODB_URI
npm run seed                             # optional sample data
npm run dev:server                       # http://localhost:4000  (API + MCP)
npm run dev:client                       # http://localhost:5173  (proxies /api to :4000)
npm test                                 # end-to-end tests (uses TEST_MONGODB_URI or local mongod)
```

Try the MCP server from the terminal, the same way Claude talks to it:

```bash
cd server
node scripts/mcp-call.js http://localhost:4000/mcp                         # list tools
node scripts/mcp-call.js http://localhost:4000/mcp create_customer '{"name":"ABC Technologies","status":"New"}'
node scripts/mcp-call.js http://localhost:4000/mcp get_customer '{"name":"ABC Technologies"}'
```

You can also use the official inspector: `npx @modelcontextprotocol/inspector`, then connect to `http://localhost:4000/mcp` with the "Streamable HTTP" transport.

## Environment variables

**Server (`server/.env` or the Render dashboard)**

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB Atlas connection string. Never commit it. |
| `PORT` | no | Render sets this automatically. Default 4000. |
| `CORS_ORIGIN` | yes in prod | Frontend origin(s), comma-separated, e.g. `https://clientflow.vercel.app` |
| `PUBLIC_APP_URL` | no | Frontend URL, used in "open in ClientFlow" links returned to Claude |
| `MCP_ACCESS_KEY` | no | If set, Claude must connect with `/mcp?key=<value>` (or a Bearer header) |
| `APP_TIMEZONE` | no | Timezone for "today" and "overdue". Default `Asia/Kolkata` |

**Client (Vercel project settings)**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Public URL of the Render service, e.g. `https://clientflow-api.onrender.com` |

## REST API

Base: `<server>/api`. JSON in, JSON out. Errors look like `{ "error": "message", "details": [{ "field", "message" }] }` with status 400, 404, 409 or 500.

| Method | Path | Description |
|---|---|---|
| GET | `/health` | `{ ok, db }`. Returns 503 if the DB is down. Used by the Render health check. |
| GET | `/dashboard` | Counts by status, conversion rate, follow-up counts, next follow-ups, recent activity |
| GET | `/customers` | Query: `search`, `status`, `followUp` (upcoming, today, overdue, completed, none), `sort` (createdAt, updatedAt, name, company, status, followUpDate), `order` (asc or desc), `page`, `limit` (max 100) |
| POST | `/customers` | Create. Body: customer fields (`name` required) |
| GET | `/customers/:id` | One customer plus its last 20 activities |
| PATCH or PUT | `/customers/:id` | Partial update. A new `followUpDate` re-opens the follow-up; `followUpDone: true` completes it |
| DELETE | `/customers/:id` | Delete |
| GET | `/follow-ups?type=` | `upcoming`, `today`, `overdue` or `completed` |
| GET | `/activities?limit=` | Recent activity log |

## MCP tools

Endpoint: `POST <server>/mcp` (Streamable HTTP, stateless, JSON responses). `GET` and `DELETE` return 405.

| Tool | Input | What it does |
|---|---|---|
| `create_customer` | `name` (required), `email`, `phone`, `company`, `service`, `status`, `followUpDate` (YYYY-MM-DD), `followUpDone`, `notes` | Saves a customer. Returns the record, its id and an app link. |
| `list_customers` | `search`, `status`, `followUp`, `sort`, `order`, `page`, `limit` | Search, filter and sort. Read-only. |
| `get_customer` | `id`, or `name` (exact name, company or email; falls back to a unique partial match) | Full record plus recent history. Read-only. |
| `update_customer` | `id` or `name` to find it, plus any fields to change (`newName` renames) | Partial update. Logs the status change and follow-up events. |
| `delete_customer` | `id` or `name` | Deletes. Marked destructive, so Claude confirms first. |
| `get_dashboard_stats` | none | Same numbers as the web dashboard. Read-only. |

Validation errors come back as tool results with `isError: true` and a readable message (for example, "Use the format YYYY-MM-DD"). Ambiguous names return a 409-style message listing matching ids, so Claude can ask which one you meant.

**Why stateless?** Each request gets a fresh MCP server and transport. Nothing is kept in memory between requests, so the endpoint survives Render restarts and scale-out with no session store, and every tool is a single database round trip.

## Connect ClientFlow to Claude

1. Copy your MCP URL: `https://<your-render-service>.onrender.com/mcp`. Add `?key=<MCP_ACCESS_KEY>` if you set one. The app's **Connect Claude** page shows it.
2. In Claude (claude.ai or the desktop app), go to **Settings → Connectors → Add custom connector**, name it `ClientFlow`, paste the URL and click **Add**.
3. In a new chat, open the tools menu and make sure ClientFlow is enabled.
4. Try: *"Add ABC Technologies as a new customer, email ops@abctech.com, interested in a website redesign, follow up next Monday."*

Custom connector availability depends on your Claude plan and on organization settings for Team/Enterprise workspaces. Check Anthropic's help center for current details.

## Deploy

**1. MongoDB Atlas.** Create a free M0 cluster. Create a database user. Under Network Access, allow `0.0.0.0/0`, since Render free instances don't have fixed IPs. Copy the driver connection string and put `/clientflow` before the `?`.

**2. Backend on Render.** Push this repo to GitHub. In Render, choose New → Blueprint → select the repo, and it reads `render.yaml`. When prompted, enter `MONGODB_URI`, `CORS_ORIGIN` and `PUBLIC_APP_URL`. You can fill the last two after step 3, then redeploy. Check `https://<service>.onrender.com/api/health` returns `{"ok":true,"db":"connected"}`.
Note: free Render services sleep after a period of inactivity and take a little while to wake. Open the health URL just before a demo, or use a paid instance during the review window.

**3. Frontend on Vercel.** In Vercel, choose New Project → import the repo, set **Root Directory** to `client`, framework Vite, and add `VITE_API_URL=https://<service>.onrender.com`. Deploy. Then set `CORS_ORIGIN` and `PUBLIC_APP_URL` on Render to the Vercel URL.

**4. Seed (optional).** Run `MONGODB_URI="<atlas uri>" npm run seed` locally.

## Security notes

- Secrets live only in Render and Vercel environment settings and in `.env` (git-ignored). The frontend contains only the public API URL.
- `helmet` adds security headers. CORS is restricted to configured origins. JSON bodies are capped at 1 MB. Search input is regex-escaped. All inputs are validated with zod before they reach MongoDB.
- MVP limitation: this version is a single demo workspace with no user accounts. Anyone with the app URL can view and edit data, and anyone with the MCP URL can call the tools unless `MCP_ACCESS_KEY` is set. Multi-user accounts with OAuth for the MCP connector are the next step on the roadmap.

## Testing

`npm test` runs 8 end-to-end tests against a real MongoDB, using the official MCP client over HTTP. They cover health, tool discovery, the full demo loop (Claude creates, website edits, Claude reads), REST CRUD with validation, search, filter and sort, follow-up logic and dashboard numbers, MCP errors, GET rejection and the access key.
