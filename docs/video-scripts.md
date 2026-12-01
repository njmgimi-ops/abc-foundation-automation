# Demo video scripts (5 videos + a 30-second teaser)

Read the **Say** lines aloud in English, slowly. **Screen** is what to show. Total about 14 minutes across five videos.
Demo customer: **Daniel Kim** (fictional). Keep each take short; if you slip, pause two seconds and say the line again, then cut it out later.

## Before you record (once)

- [ ] Open `docs/demo-data.md`. The proposal and invoice links are in your private note, not in this repo.
- [ ] Browser: a clean window or profile, 1920x1080, zoom 110%, bookmarks bar hidden, notifications off.
- [ ] Windows to arrange: the website, your inbox (the office Gmail), the n8n Executions page, Google Calendar, Google Drive.
- [ ] Hide anything private: other emails in the inbox list, tabs, your phone number on screen. Use the fictional 555 number for forms.
- [ ] Ava's number, +1 469 699 1186, is the demo line. A call costs about $0.25 of Vapi credit. Say "Daniel Kim" and a 555 number, not yours.
- [ ] Recorder: OBS, Loom or Windows Game Bar. Record the mic clearly; a quiet room matters more than a fancy mic.
- [ ] After a recording, reset the demo rows (steps in `docs/demo-data.md`).

Tip: the pages have an "Automation Inspector" (the lightning button at the bottom right). Open it on `book.html` and `lab.html` to show the JSON that goes to n8n. It is turned off on the proposal and job pages on purpose (it would show their secret key).

---

## Teaser (0:30), for the top of the portfolio and social posts

| Screen | Say |
|---|---|
| The home page, then a phone calling Ava (or the call log) | "A homeowner finds a crack at 10 at night and calls this foundation company." |
| The booking in Google Calendar, the confirmation email | "An AI agent answers, books a free inspection, and sends the confirmation." |
| The signed agreement PDF, then the job page with three green steps | "Then the system handles the proposal, the signature, the permits and the crew." |
| The roadmap page with 23 cards | "Twenty-three automations, built with n8n and Vapi. Here is how it works." |

---

## Video 1: Overview (2:00)

**Goal:** the problem, the journey, and the map of the system.

| Time | Screen | Say |
|---|---|---|
| 0:00 | Portfolio page top | "This is an AI front office for a foundation repair company in Dallas. It is a practice build, made the way a real client would need it." |
| 0:15 | Scroll to "The problem" | "These companies lose jobs in three ways: missed calls at night, paperwork that slips between people, and rules that are easy to break, like calling someone who did not give consent." |
| 0:40 | "The customer journey" list | "The system follows the customer from the first call to the Google review: booking, property briefing, inspection day, proposal and signature, permits, crew and materials, invoice, warranty, review and yearly reminder." |
| 1:15 | `roadmap.html`, filter by phase | "Each of the 23 automations is a card here, with the problem it solves, the trigger, and the steps. They are built in n8n, and the voice agent, Ava, runs on Vapi." |
| 1:40 | The "What is built in" section | "Rules are built in: consent and quiet hours for AI calls, opt-outs, one review link for everyone, and an 811 ticket before any digging." |
| 1:55 | Videos grid | "The next videos show it working, step by step." |

---

## Video 2: From lead to booked inspection (3:00)

**Goal:** show A4, Ava, A3, C2, C1 working together.
**Setup:** demo lead and appointment exist for Daniel Kim; for the live part use a *new* name and a 555 number.

| Time | Screen | Say |
|---|---|---|
| 0:00 | `index.html` hero form | "A homeowner fills in this form. Notice the consent checkbox: the AI will only call if they tick it." |
| 0:20 | Open the Inspector, submit | "The Inspector shows exactly what is sent to n8n." |
| 0:35 | n8n Executions: [A4] Lead Capture | "n8n saves the lead, checks consent and the do-not-call flag, and starts a call within a minute." |
| 0:55 | Phone rings or the Vapi call log | "Here is Ava, the AI agent. It says it is an AI, asks one question at a time, and reads the address back digit by digit to avoid mistakes." |
| 1:30 | Dial +1 469 699 1186 (short live call) or play a recording | "A caller can also ring the number directly. Ava checks if it is a returning customer, offers two real times from the calendar, and books." |
| 2:00 | Google Calendar event, confirmation email | "The booking lands on the calendar and the customer gets a confirmation with a link to send crack photos." |
| 2:20 | Executions: [C2] Property Data Lookup, then the inspector briefing email | "Right after booking, n8n looks up the address in three free public sources: county, soil shrink-swell, and flood zone. The inspector gets a briefing before the visit." |
| 2:45 | `upload.html` photo upload, Drive folder | "The homeowner uploads crack photos and they go to a Drive folder for that appointment." |

---

## Video 3: Proposal, signature and deposit (3:00)

**Goal:** C3, C4, then D3 starting by itself.
**Setup:** proposal `P-DEMO-1001` is unsigned. Open the private proposal link.

| Time | Screen | Say |
|---|---|---|
| 0:00 | The n8n create-proposal form | "On site, the inspector fills in this short form: piers, drainage, permit fee and the deposit percentage." |
| 0:25 | The proposal email, then the proposal page | "The homeowner gets a private link. The page shows the scope, the total and the deposit. The link has a secret key, so no one else can open it." |
| 0:50 | Ask a question on the page | "A question goes straight to the office." |
| 1:10 | Type the name, tick owner and agree, press Sign | "To sign, the homeowner types their full name, confirms they own the property, and agrees to sign electronically." |
| 1:30 | The email with the PDF, the PDF itself | "A signed PDF is made with the name, the time and the IP address, saved to Drive, and emailed. The follow-up reminders stop on their own." |
| 1:55 | The office email "Signed" | "The office is told to record the deposit." |
| 2:10 | The Deposit received form | "When the check arrives, the office fills in this form. If the amount is too low, or the proposal is not signed, it refuses and tells the office why." |
| 2:35 | Executions: [C4] then [D3], and the permit email | "A good entry marks the proposal sold, creates the job, and starts the permit and 811 process by itself." |

---

## Video 4: Permits, crew and the field day (3:00)

**Goal:** D3, D4, D1, D2.
**Setup:** a job in "Permitting" (run the deposit form in video 3) or use the one it created.

| Time | Screen | Say |
|---|---|---|
| 0:00 | The permit email | "The permit coordinator gets one email: when to open the Texas811 ticket, the city permit task, and a link to the job page." |
| 0:20 | The job page | "Texas requires an 811 ticket at least two business days before digging, and not too early either. The page keeps track." |
| 0:35 | Enter an 811 ticket, then try to confirm utilities | "If you try to confirm the utilities before the legal start time, the system says no. Weekends and holidays are skipped." |
| 1:05 | Utilities, then the permit number | "Three green steps, and the job becomes ready to schedule. Nothing can be scheduled before this." |
| 1:25 | The crew form (pick a date) | "Now the crew form. It refuses weekends and dates that leave no time for the supplier to deliver." |
| 1:50 | Calendar event, supplier purchase order, crew email | "It books the crew, works out the materials from the pier count, emails the supplier a purchase order, and tells the crew lead and the homeowner." |
| 2:15 | The inspector's route email | "On inspection days, the inspector gets a route in time order, with drive times and a warning if two stops are too close together." |
| 2:35 | Click "On my way" and show the customer's email, then the status page | "One tap tells the customer the inspector is on the way, with an estimated arrival and a status page." |

---

## Video 5: After the job, and staying compliant (2:30)

**Goal:** E3, E1, E2, E4, B1, B2, A5 and the rules.

| Time | Screen | Say |
|---|---|---|
| 0:00 | The warranty form with `J-DEMO-1001`, then the PDF | "When the final payment is in, the office ticks one box and a numbered lifetime warranty certificate is made and emailed." |
| 0:25 | The invoice page | "Invoices have a private page and automatic reminders at day 3, 7 and 14." |
| 0:45 | The review request email | "The review request goes to every customer with the same Google link. We never send happy customers to Google and unhappy ones somewhere else, because that breaks Google's rules." |
| 1:10 | The private feedback page and the referral form | "Private feedback goes to the owner, and happy customers can refer a neighbor." |
| 1:25 | The maintenance sign-up and the yearly reminder | "A yearly drainage check keeps the warranty healthy and brings customers back." |
| 1:40 | The missed-call email and the nurture email with its Stop link | "If a call drops, the office is told to call back. Leads who did not book get three short emails, each with a Stop link." |
| 2:00 | The reactivation dry-run report | "The reactivation list shows the rules: consent, not on the do-not-call list, quiet hours in the customer's own time zone. For now it is a report. Real calls need an outbound number." |
| 2:20 | The portfolio "What is real" table | "Texts, outbound calls and card payments are the three things a client adds. The flows are ready for them." |

---

## After recording

1. Upload to YouTube as **Unlisted** (or Loom). Copy the id after `watch?v=`.
2. Open `website/portfolio.html`, find the `PORTFOLIO` block near the bottom, and paste each id into `youtube: ""`.
3. Fill `contact: { label, url }` with your Upwork or LinkedIn link.
4. Commit and push. The "Video coming soon" boxes turn into players.
