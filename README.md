# CareSync — Web application

CareSync helps patients in Bangladesh compare consultation fees, choose a time and book a clinic or video visit. Doctors manage their schedules and patient queues. Administrators review applications and payments.

[Live website](https://caresync-specialists.vercel.app) · [Client](https://github.com/fahad1420/caresync-client) · [Server](https://github.com/fahad1420/caresync-server) · [API health](https://caresync-specialists-api.onrender.com/api/health)

## Evaluator sign-in

[Open the login page](https://caresync-specialists.vercel.app/login). These shared accounts belong to the public assignment demo. Use fictional details and Stripe test cards only. Profiles, ratings and patient stories are fictional.

| Role | Email | Demo password |
| --- | --- | --- |
| admin | admin@caresync.com | `Admin@1234` |
| doctor | doctor@caresync.com | `Demo-135e86befa89c6d69c54` |
| patient | patient@caresync.com | `Demo-135e86befa89c6d69c54` |

- **Patient** — Find a specialist, save a profile, reserve a slot or cancel a pending visit. Paid receipts are under Payment history.
- **Doctor (Operator)** — Set availability, mark attendance, issue prescriptions and review monthly earnings.
- **Admin** — Check doctor applications, manage roles and departments, review support tickets and audit transactions.

For video, use separate browser profiles. Open the same confirmed online appointment on both sides. The doctor selects **Mark present and begin visit**, then both participants select **Join video**. Direct calls use STUN. Some networks require a TURN relay, which this demo does not include.

## Frontend stack

Next.js App Router, React, TypeScript and Tailwind CSS. TanStack Query handles server data, React Hook Form and Zod handle forms, and Recharts renders dashboard charts. Lucide supplies icons and Sonner displays notifications.

## Local setup

Use Node.js 24 and npm. Clone both repositories into the same parent directory. Run the following in PowerShell from that directory.

```powershell
git clone https://github.com/fahad1420/caresync-server.git
git clone https://github.com/fahad1420/caresync-client.git
cd caresync-server
npm ci
Copy-Item .env.example .env
npm run build
```

In the server's `.env`, set `WEB=http://localhost:3000`, `API=http://localhost:4000` and `PORT=4000`. Generate a random `JWT_SECRET` of at least 32 characters. Choose local `ADMIN_PASSWORD` and `DEMO_PASSWORD` values with at least six characters including uppercase and lowercase letters. Use the emails above with those local passwords.

Run `npm run demo` in the server folder. It starts a disposable MongoDB replica set and seeds sample data. The first run can download MongoDB. In a second terminal, start in the parent folder.

```powershell
cd caresync-client
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). Set `API=http://localhost:4000` in the client environment. Restart Next.js after changing environment values.

## Configuration

Vercel uses the Next.js preset. Set `API` to the Render origin without a trailing slash. Set `NEXT_PUBLIC_GOOGLE_ID` to the same Google web client ID as the server and authorize the frontend origin in Google Cloud. Set `NEXT_PUBLIC_STUN_URL` to `stun:stun.cloudflare.com:3478` for ICE discovery. Rebuild after changes.

Gemini, ImgBB and Stripe credentials belong only on the [server](https://github.com/fahad1420/caresync-server#configuration). AI suggestions are for navigating the demo, not diagnosis.

## CareSync Assistant

Open [CareSync Assistant](https://caresync-specialists.vercel.app/ai-assistant) and check the consent box. Enter sends a question and Shift+Enter adds a line. New Conversation clears the chat and resets consent. Specialist cards link to a profile and the listed appointment slot. Availability is checked again when booking.

## Assignment-10_CAT_0001

| Technical challenge | Implementation |
| --- | --- |
| MongoDB aggregation | `analytics.ts` groups appointments by month, sums verified revenue and averages doctor ratings. |
| Double booking | `slots.ts` rejects overlaps. `appointments.ts` reserves slots transactionally and releases cancelled or expired holds. |
| JWT authorization | `auth.ts` checks the signed session, account version, suspension and role. Route handlers check ownership. |
| Compound filtering | `catalog.ts` combines name, specialty, city, fee and visit mode before sorting and paging in MongoDB. |

The three optional features are persistent light and dark themes, downloadable PDF invoices and saved specialists.

## Tests

Run `npm run lint`, `npm run build` and `npm test` in each repository, server first. Tests use disposable data. Playwright uses Edge by default. Set BROWSER_CHANNEL to chrome for Chrome. For the extended layout and accessibility review, run `$env:REVIEW_ONLY="1"; node test.mjs` after npm test.

[Desktop screenshot](screenshots/home-1440.png) · [Mobile screenshot](screenshots/home-375.png) · [Asset credits](THIRD_PARTY.md)

AI tools assisted with implementation, testing and documentation.
