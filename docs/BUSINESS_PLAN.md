# ClientFlow business plan

> **Read this first.** ClientFlow has no customers or revenue yet. Every number below that isn't a hosting list price is an **assumption** or a **target**, and is labeled that way. Hosting prices are based on public pricing pages as I understand them. Re-check Render, Atlas and Vercel pricing before quoting them.

## Target market

**Who:** solo freelancers, consultants and small service agencies (1–10 people) — designers, developers, marketers, CAs, coaches, interior designers, recruiters — who sell services to a few dozen clients at a time.

**Where first:** India, then other English-speaking freelance markets. India has a very large freelance and small-agency workforce, and many of these businesses already pay for a Claude or ChatGPT plan.

| Segment | Pain | What they use today |
|---|---|---|
| Solo freelancers | Leads scattered across WhatsApp, email and LinkedIn; forgotten follow-ups | Notes app, spreadsheets |
| Consultants and coaches | Need a light pipeline and reminders, not a "sales tool" | Spreadsheets, calendar |
| Small agencies (2–10) | A shared view of who is talking to which client | Google Sheets, or a CRM they stopped updating |

## Value proposition

"Tell Claude about a lead the way you'd tell a colleague. ClientFlow remembers it, shows you who to call today, and never forgets a follow-up."

**Why not just Claude?** Claude forgets between chats. It can't show you a dashboard tomorrow morning, can't flag what's overdue, and can't let a teammate edit the same record. ClientFlow is the persistent memory, the screen and the source of truth.

**Why not HubSpot or Zoho?** They're built for sales teams. Data entry is the reason small users abandon them. With ClientFlow, Claude does the data entry from a sentence, a pasted email or a meeting note.

**Why we're cheap to run:** we pay for no AI. The customer's own Claude plan pays for all the thinking, so our cost per user is only hosting and storage.

## Pricing (proposed, not validated)

| Plan | Price | Includes |
|---|---|---|
| Free | ₹0 | 25 customers, Claude connector, dashboard |
| Pro | ₹399/month (≈ $5) | Unlimited customers, follow-up reminder emails, CSV import/export |
| Team | ₹999/month for up to 5 seats | Shared workspace, assign owner, activity per member |

To validate in the first month: interview 20 freelancers and test willingness to pay ₹299 vs ₹399 vs ₹499.

## Cost to run

**Fixed hosting (actual list prices, to verify):**

| Item | Now (MVP) | At ~1,000 paying users (estimate) |
|---|---|---|
| Vercel (frontend) | Free Hobby tier. Commercial use needs Pro, about $20/month. | ~$20/month |
| Render (API + MCP) | Free tier (sleeps when idle); Starter is about $7/month | ~$25–$85/month (1–2 standard instances) |
| MongoDB Atlas | Free M0 (512 MB) | Dedicated M10, roughly $57/month |
| Email reminders (future) | — | ~$15–$20/month on a transactional email plan |
| **AI cost** | **$0** | **$0, paid by the customer's own Claude plan** |

**Per customer (assumption):** a CRM record plus its activity log is about 2–5 KB, so 1,000 users with 300 customers each is roughly 1–2 GB of data. At around $150–$180/month total infrastructure for 1,000 users, that's **about $0.15–$0.20 (₹13–₹17) per user per month**. That's roughly 96% gross margin at ₹399.

## Revenue projections (scenarios, not forecasts)

Assumptions: 5% of free sign-ups convert to paid, blended ARPU about ₹450/month (mostly Pro, some Team), and 4% monthly churn on paid.

| | Sign-ups (cumulative) | Paying users | MRR | ARR |
|---|---|---|---|---|
| Month 3 | 1,000 | 50 | ₹22,500 | ₹2.7 lakh |
| Month 12 | 12,000 | 600 | ₹2.7 lakh | ₹32 lakh (~$39k) |
| Month 36 | 120,000 | 6,000 | ₹27 lakh | ₹3.2 crore (~$390k) |

The scenario that matters most is the conversion rate. At 2% instead of 5%, month-12 ARR is about ₹13 lakh. These are targets to steer by, not predictions.

## First 100 customers

1. **Founder-led sales in communities (customers 1–30).** Freelancer communities on LinkedIn, Reddit (r/freelance, r/IndianFreelancers), design and dev Discord and WhatsApp groups. Do personal onboarding calls, set up their Claude connector live, and import their spreadsheet.
2. **Build in public with the demo clip (31–60).** A 30-second screen recording, "I told Claude about a lead in one sentence and it landed in my CRM", posted on LinkedIn and X twice a week, plus a Product Hunt launch.
3. **Claude-user channels (61–80).** Submit to MCP server directories and connector lists. Write "How I use Claude as my CRM" guides. People searching for "Claude MCP CRM" are exactly the target user.
4. **Partnerships (81–100).** Freelance course creators and coworking spaces. Offer their members 3 months of Pro free in exchange for a workshop slot.
5. **Referral loop.** Give one free month of Pro per referred paying user.

## One-year plan

- **Months 0–3:** user accounts with Google sign-in, OAuth for the MCP connector, one workspace per user, CSV import, daily "due today" email digest. Goal: 50 paying users and weekly interviews.
- **Months 4–6:** Team plan (shared workspaces, owners), more MCP tools (log interaction, bulk import from a pasted list, search notes). Also list in connector directories. Goal: 250 paying users.
- **Months 7–12:** simple deals and amounts (pipeline value), invoice and payment status links (a natural fit with spend and payments platforms), a ChatGPT connector (same MCP server), and a mobile-friendly PWA. Goal: about 600 paying users and ₹30 lakh ARR run-rate.

## Three-year plan

- **Year 2:** become the default "memory" for service businesses that work through AI assistants: proposals, invoices and payment follow-ups tracked in the same place Claude writes them. Add integrations with Gmail, WhatsApp Business and calendars, which bring in data while Claude still does the thinking. Target: 2,500 paying users.
- **Year 3:** agency tier with roles and reporting, a partner/reseller program, and Southeast Asia and Middle East markets. Target: about 6,000 paying users, around ₹3 crore ARR, with a small team (3–5 people) thanks to near-zero AI cost.

## Key risks

| Risk | Mitigation |
|---|---|
| Claude or ChatGPT ships built-in memory or a CRM | Our value is the shared, persistent, multi-user record and dashboard. Stay connector-agnostic so both assistants work. |
| Users without a paid AI plan | The free tier and web UI work without Claude. Claude makes it faster but isn't required to use the data. |
| Low willingness to pay in India | Keep pricing low, and keep infrastructure costs near zero per user. |
| Data privacy | No AI processing on our side means customer data never leaves for a model provider through us. Add encryption at rest and a clear privacy policy before launch. |
