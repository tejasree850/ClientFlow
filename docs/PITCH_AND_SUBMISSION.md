# ClientFlow: 5-minute founder pitch and submission checklist

Everything in [brackets] is yours to fill in with true facts. I haven't invented any personal background or results.

Total target: **4:40**, which leaves 20 seconds of buffer under the 5-minute limit. Speak at about 140 words per minute.

---

## 1. Who you are (0:00–0:45)

**On screen:** your face (webcam), or the ClientFlow dashboard behind you.

> Hi, I'm [NAME], founder of ClientFlow. I'm a [ROLE / STUDENT AT … / DEVELOPER WITH X YEARS IN …]. I've worked on [ONE LINE: domain or kind of products you build]. The reason I built ClientFlow is [REAL REASON — e.g. "I freelanced for a year and lost two clients because I forgot to follow up" — only if true]. I like building small products that solve one painful problem well, and that's what this is.

(~80 words)

## 2. Your best work (0:45–1:15)

**On screen:** one proof image — a GitHub repo, live product, certificate, metric dashboard or article.

> The thing I'm proudest of is [PROJECT]. [What it did, in one sentence.] The result was [REAL NUMBER: users, downloads, % faster, revenue, rank, grade]. You can see it here: [LINK on screen].

(~50 words. Use one concrete number you can prove.)

## 3. Why this business will win (1:15–2:15)

**On screen:** the dashboard with seed data; scroll slowly.

> ClientFlow is a CRM for freelancers, consultants and small agencies. These people get leads from WhatsApp, email and LinkedIn, and keep them in their head or a spreadsheet. Follow-ups get forgotten, and a forgotten follow-up is lost money.
>
> Big CRMs are built for sales teams, and the data entry kills them. But these same people already pay for Claude and use it every day.
>
> So ClientFlow lets Claude do the data entry. You say "add this lead, follow up Monday" and it's in your CRM.
>
> Why not just Claude? Claude forgets between chats. It can't show you a dashboard tomorrow morning, tell you what's overdue, or let your teammate edit the same record. ClientFlow is the memory and the screen. And because Claude does the thinking on the customer's own plan, we pay nothing for AI.

(~140 words)

## 4. Demo (2:15–4:00)

**Before recording:** open `/api/health` so Render is awake. Run the seed. Have Claude open with the ClientFlow connector enabled, and ClientFlow open on the Customers page in a second tab or window, side by side if you can.

| Time | Do | Say (short) |
|---|---|---|
| 2:15 | In Claude, type prompt A (below) and send. Approve the tool call if asked. | "I'll tell Claude about a lead I met today." |
| 2:35 | Point at Claude's reply showing `create_customer` was called. | "Claude called ClientFlow's create_customer tool." |
| 2:45 | Switch to ClientFlow → Customers. ABC Technologies is at the top with **via Claude**. | "And here it is, live in the app, marked as created by Claude." |
| 2:55 | Open it. Show the notes, follow-up date and history. | "Claude also wrote the notes and set the follow-up." |
| 3:05 | Click **Converted**. The toast appears and the history updates. | "They signed. I update the status myself, right here." |
| 3:15 | Back in Claude, type prompt B. | "Now let's check that Claude sees my change." |
| 3:30 | Claude answers that the status is Converted. | "Claude reads the change I made on the website. One source of truth." |
| 3:40 | Type prompt C. Claude lists overdue follow-ups and drafts check-in messages. | "This is the part I use most: what's overdue, with drafts written for me." |
| 3:55 | Flash the Dashboard: Overdue count, pipeline bar. | "And every morning, this dashboard." |

**Demo prompts** (copy-paste):

- **A:** `Add a new customer to ClientFlow: ABC Technologies, contact ops@abctech.com, +91 98765 43210. I met them at a startup meetup today; they want a website redesign before Q1 and their budget is around ₹2 lakh. Set status to Interested and follow up on Monday.`
- **B:** `Get ABC Technologies from ClientFlow again. What's its status now?`
- **C:** `Which of my follow-ups in ClientFlow are overdue? For each one, write me a two-line WhatsApp check-in message.`
- Backup, if time allows: `Mark Rohan Mehta's follow-up as done and add a note that he asked for a revised quote.` or `Delete Arjun Kapoor from ClientFlow.`

## 5. The money (4:00–4:40)

**On screen:** one simple slide or the Business Plan table.

> It costs us almost nothing per customer, because we pay for no AI. Only hosting and the database. I estimate under 20 cents per user per month at a thousand users. That's an assumption, not a measured number yet.
>
> Pricing: free up to 25 customers, then ₹399 a month for Pro, and ₹999 for a team of five.
>
> The first 100 customers come from founder-led onboarding in freelancer communities, a short demo clip posted twice a week, and MCP connector directories, where people are literally searching for this.
>
> In one year, the target is 600 paying users and about ₹30 lakh ARR. In three years, ClientFlow becomes the memory for service businesses that work through AI: leads, proposals and payment follow-ups, at about ₹3 crore ARR. Thank you.

(~130 words)

---

## Recording tips

- Use Loom, OBS or a screen recorder at 1080p. Increase the browser zoom to 110–125% so text is readable.
- Record the demo first, while you're fresh, then record sections 1–3 and 5 as separate takes, and join them.
- Do a full dry run. Claude's responses vary in length, so if it's slow, cut the wait in editing. Don't fake results.
- Check the final length is **under 5:00** before uploading. Use an unlisted YouTube link or a Loom link with public access.

---

## Submission checklist

- [ ] **Video link:** under 5 minutes, publicly viewable.
- [ ] **Live app URL:** the Vercel URL. There's no login in this MVP, so tell reviewers that.
- [ ] **MCP link:** `https://<render-service>.onrender.com/mcp` (plus `?key=…` if you set `MCP_ACCESS_KEY`), with these steps:
  1. Claude → Settings → Connectors → Add custom connector
  2. Name: ClientFlow. URL: (above). Click Add.
  3. In a new chat, enable ClientFlow in the tools menu.
  4. Try: "Add ABC Technologies as a new customer and follow up next Monday."
- [ ] Before submitting, open the health URL and confirm `"db":"connected"`.
- [ ] Consider a paid Render instance during the review window so the reviewer's first request isn't slow while the free instance wakes up.
- [ ] Confirm the repo has no `.env` committed (`git ls-files | grep .env` should show only `.env.example` files).
- [ ] Do one real Claude test of all 6 tools on the deployed URL before recording.
