# Demo data: "Daniel Kim" (for videos and the portfolio)

Fictional homeowner, 555 phone number, one row per table. Everything else in the practice system was cleaned on
2026-12-02 (a backup of the old test rows was saved as a JSON file in the owner's Google Drive).

| Table | Row | State |
|---|---|---|
| Leads | `L-DEMO-1001` Daniel Kim, +1 214 555 0148, ZIP 75040 | Booked (B2 nurture skips it) |
| Appointments | `APT-DEMO-1001`, Fri Dec 4 10 AM, 200 N 5th St, Garland | Booked, C2 soil/flood data filled |
| Calls | `demo-call-1001` | Ava call, score Hot |
| Proposals | `P-DEMO-1001`, $8,800, deposit $2,200 | **Sent, unsigned** (sign it live in a video) |
| Jobs | `J-DEMO-1001` | Completed (warranty form works on it) |
| Invoices | `INV-DEMO-1001`, balance $6,600 | Sent, reminders switched off |

## Links

The proposal and invoice links carry a secret key, so they are **not** in this public repo (anyone could sign the demo proposal and trigger emails).
The owner keeps them in a private note outside the repo. Rebuild one yourself with the row's `token` column:

- `proposal.html?id=P-DEMO-1001&k=<token of the Proposals row>`
- `invoice.html?id=INV-DEMO-1001&k=<token of the Invoices row>`
- Office forms (no secret in the URL, for the office only): create proposal `https://pafekot783.app.n8n.cloud/form/441ce95e-571f-4649-996a-3397df577c93`, deposit received `https://pafekot783.app.n8n.cloud/form/abc-deposit`, job paid / warranty `https://pafekot783.app.n8n.cloud/form/02060ae2-c622-46dc-b35c-f327ab7d9246`, review request `https://pafekot783.app.n8n.cloud/form/087c1811-f331-46c1-9bc6-ecadd2a92d6c`

## A good order for a demo video

1. Website form or a call to Ava (A4 / A3 / C2 / A5 call log) → emails and Calendar event appear.
2. Open the proposal link, sign it (C4) → signed PDF email.
3. Deposit form with `P-DEMO-1001`, $2,200 (C4 → D3) → permits + 811 email and the office job page.
4. On the job page: 811 ticket, utilities, permit (D3 rules refuse too-early steps) → Ready to schedule → book the crew (D4).
5. Warranty form on `J-DEMO-1001` (E3), invoice link (E1), review request (E2).

Each live run changes the demo rows (for example the proposal becomes Signed). To reset, edit the row in the n8n Data tables
(status back to Sent, clear the signer_*, signed_*, deposit_* and job_id columns).
