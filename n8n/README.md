# n8n workflow exports

26 workflows (all 23 automations, plus the shared Vapi tools router), exported 2026-12-01 from the
practice instance. Import one in n8n with **Workflows → Import from file**.

| File | Automation | Trigger |
|---|---|---|
| `A3-booking-confirmation.json` | A3 Booking confirmation (Calendar + email, calls C2) | Sub-workflow (from TOOLS) |
| `A4-lead-capture.json` | A4 Speed-to-lead | POST `abc/new-lead` |
| `A5-vapi-end-of-call-report.json` | A5 Call log + lead score (runs B1 after each call) | POST `abc/vapi-events` |
| `A5-reactivation-calls-dry-run.json` | A5 Reactivation calls, dry run (call list for the office) | Monthly 1st 10 AM, POST `abc/reactivation-preview` |
| `A6-emergency-request.json` | A6 Emergency request + escalation | POST `abc/emergency`, GET `abc/emergency-ack` |
| `B1-missed-call-follow-up.json` | B1 Missed call follow-up (email) | Sub-workflow (from A5 call log), POST `abc/missed-call` |
| `B2-lead-nurture.json` | B2 Lead nurture, 3 emails + stop link | Daily 10:30 AM, GET `abc/nurture-stop` |
| `B3-24h-reminder.json` | B3 24-hour reminder | Daily 9 AM |
| `B3-reschedule.json` | B3 Reschedule | POST `abc/appointment` |
| `B4-proposal-follow-up.json` | B4 Proposal follow-up | Daily 10 AM |
| `B5-financing-interest.json` | B5 Financing interest | POST `abc/financing-interest` |
| `C1-crack-photo-upload.json` | C1 Crack photos → Drive | POST `abc/inspection-media` |
| `C2-property-data-lookup.json` | C2 Census / USDA soil / FEMA flood lookup | Sub-workflow, POST `abc/property-lookup` |
| `C3-create-proposal.json` | C3 Create proposal | n8n form |
| `C3-proposal-page.json` | C3 Proposal page data + actions | GET `abc/proposal-data`, POST `abc/proposal-action` |
| `C4-sign-and-deposit.json` | C4 Click-to-sign agreement PDF + deposit form → D3 | POST `abc/proposal-sign`, n8n form `/form/abc-deposit` |
| `D1-inspector-route.json` | D1 Inspector route | Daily 6 PM, POST `abc/route-preview` |
| `D2-inspector-on-the-way.json` | D2 On the way / arrived emails (links in the D1 route email) | GET `abc/on-the-way` |
| `D3-permit-and-811.json` | D3 Permit + Texas811 | POST `abc/job-sold`, GET `abc/job-compliance-data`, POST `abc/job-compliance`, daily 8 AM |
| `D4-crew-and-materials.json` | D4 Crew + materials | POST `abc/crew-schedule`, daily 4 PM |
| `E1-invoicing-and-payment-reminders.json` | E1 Invoices + reminders | Daily 9 AM, GET `abc/invoice-data` |
| `E2-review-request.json` | E2 Review request (same Google link for everyone) | n8n form, daily |
| `E2-feedback-and-referral.json` | E2 Private feedback + referral | POST `abc/review-feedback`, POST `abc/referral` |
| `E3-warranty-certificate.json` | E3 Warranty certificate PDF | n8n form |
| `E4-maintenance-reminders.json` | E4 Maintenance plan reminders | POST `abc/maintenance-signup`, daily |
| `TOOLS-vapi-tools-router.json` | Vapi function tools for Ava | POST `abc/vapi-tools` |

## Before you import

- **Credentials are not in the files.** Nodes only name them (`Gmail account`, `Google Calendar account`,
  `Google Drive account`). Create your own and pick them on each node.
- **Data tables:** nodes point at the table ids of the practice instance (Leads, Appointments, Calls, Proposals,
  Jobs, Invoices, Maintenance, Incidents; columns in `docs/02-data-model.md`). Create the tables and re-select them.
- **Sub-workflow ids:** A3 calls C2, TOOLS calls A3 and the A5 call log calls B1 by id. Re-select them after import.
- **Emails** go to `test-inbox@example.com` (the real test inbox was removed for this public repo). Set your own
  addresses in the Code nodes (`COORDINATOR_EMAIL`, `CREW_EMAIL`, `SUPPLIER_EMAIL`, …) and Gmail nodes.
- The website links point at the GitHub Pages demo; change `SITE` / `OPS_PAGE` in the Code nodes for your own site.
- A5 reactivation, B1, B2, C4 and D2 read the office inbox from the Gmail credential at run time (Gmail profile call), so no address is stored.
- Set each workflow's timezone to `America/Chicago` (the schedules are Dallas time).

## How these files were made

The n8n Cloud trial has no public API, so the workflows were built and changed through the n8n MCP server.
A3 … E4 and TOOLS come from the backup taken before the move to the new instance (already re-pointed to the new
credential and table ids). A5 reactivation, B1, B2, C4, D1, D2, D3 and D4 are compiled from the same Workflow SDK code that was sent to n8n.
The A5 call log export has the B1 hook node added to match the live workflow. Node positions may differ slightly from the n8n canvas. No API keys are stored anywhere: Vapi, Google and Gmail
access lives in n8n credentials.
