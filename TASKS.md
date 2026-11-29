# Task board

The user wants short task lists in simple Roman Urdu: task + why (kyun) + done-when. No long lessons.
User is on n8n Cloud trial (1,000 executions) and Vapi trial ($5 credit, 1 free inbound-only US number).

## Live resources
- Website: https://njmgimi-ops.github.io/abc-foundation-automation/ (`?n8n=test` sends to /webhook-test/)
- n8n: https://hamasoj.app.n8n.cloud (project id `rZpNJNz8WyWJJl1r`)
  - Workflow `[A4] Lead Capture` id `zFM28M5HfMf2x1Zs`: POST `abc/new-lead` → Leads table (published)
  - Workflow `[TOOLS] Vapi Tools Router` id `m1D7YjNORKeuIT0M`: POST `abc/vapi-tools`, tools `check_availability`, `book_inspection` (published)
  - Workflow `[A5] Vapi End-of-Call Report` id `GiWtYzvoP79M2upQ`: POST `abc/vapi-events` → Calls table (published)
  - Data table `Calls` id `2f6MOpfY1rJWV7D0`
  - Data table `Leads` id `H0SeOVPWC4RfHfHr`, `Appointments` id `zDt1nyhaAllFfxwt`
- Notes: website posts form-urlencoded (avoids CORS preflight). n8n expressions block the field name
  `arguments`, so Vapi tool args are read inside Code nodes.

## Status
- [x] T1 Website live
- [x] T2 Form → n8n → Leads table
- [x] T3 n8n tools for Ava (availability + booking)
- [x] T4 Vapi assistant "Ava – ABC Booking" (id `d3eb4d51-cdcd-4e4f-9442-0af065491385`, v2, GPT-4o-mini + Shimmer) + tools check_availability, book_inspection, end_after_booking_or_decline. check_availability tested OK (exec #12); booking row in Appointments to be confirmed
- [x] T4b `lookup_customer` tool: n8n branch in `[TOOLS] Vapi Tools Router` (published; reads Leads + Appointments by caller phone). Vapi tool id `f4e28b7d-f5a7-47b4-92ea-c5d220df0841` attached to Ava, prompt step 0 added, published as v7. Not yet tested with a real phone call (web calls have no number; test after T9)
- [x] T4c FAQ knowledge base: `vapi/faq.txt` uploaded to Vapi, Query tool `company_faq` (KB `abc-faq`) attached to Ava. Web call confirmed answer comes from FAQ. Financing question (must not quote rates) still to confirm
- [x] T5 End-of-call report → Calls table. Workflow `[A5] Vapi End-of-Call Report` id `GiWtYzvoP79M2upQ` (POST `abc/vapi-events`, published), data table `Calls` id `2f6MOpfY1rJWV7D0`. Assistant Server URL set, Server Messages = end-of-call-report only. Tested with 2 real web calls
- [x] T6 Lead score from Ava structured output. Vapi structured output `lead_qualification` attached to Ava (v8); `[A5]` workflow reads `message.artifact.structuredOutputs[*].result` and writes `score` (Hot/Warm/Cold), `score_reason`, `structured_json` to Calls. Hot/Warm/Cold verified with simulated payloads (rows `test-score-*` in Calls, safe to delete). Still to confirm with one real web call that Vapi's real payload has the same shape
- [x] T7 Outside-DFW ZIP → no AI call. `[A4] Lead Capture` now sets `in_dfw` (ZIP prefixes 750-753, 760-762); non-DFW or missing ZIP → status "Out of area - no AI call" and goes to the No Call branch even with consent. Tested: 78701 → out of area, 75040 → ready for AI call (test rows `t7-test` in Leads, is_test=true). Note: Ava's phone flow still checks DFW only through her prompt
- [x] T8 Emergency transfer: FAQ fixed to match prompt (flooding -> transfer). Done via Vapi Composer: Transfer Call tool `transfer_to_oncall` id `ca398231-825c-4c78-863d-4099e2d3a0a7` (blind, +923289916770, says "I'm connecting you to our on-call manager now") attached to Ava, Safety-first sentence added (flooding / crack widening fast / door won't open → transfer_to_oncall), published v10. Live Ava prompt had no transferCall line (differs from repo prompt). faq.txt re-uploaded and real phone transfer test confirmed by user 2026-11-26
- [x] T9 Free Vapi number +1 469 699 1186 → Ava inbound. Real phone call tested 2026-11-23: lookup_customer recognised caller ("Welcome back"), booking row APT-1795456234502 in Appointments, Calls row with score Warm (also confirms T6 real payload shape and T4b). Known issue: Ava stored only ZIP as address (did not ask full street address)
- [x] Ava audio: backgroundSound off + smart denoising on (via Composer), confirmed by user 2026-11-26
- [x] T10 Gmail + Google Calendar credentials in n8n: `Gmail account` id `OXl5s4KrJrTWrHz6` (gmailOAuth2), `Google Calendar account` id `9AShGMDrKcVWPJh1` (googleCalendarOAuth2Api), connected 2026-11-26
- [x] T11 Booking confirmation email: workflow `[A3] Booking Confirmation` id `8txAiGDWQiM1kuXf` (Execute Workflow Trigger, published) creates a 1h Google Calendar event (primary), emails the customer via Gmail (falls back to the test inbox when no email), and writes `calendar_event_id` + `confirmation_sent_to` (new columns) on the Appointments row. `[TOOLS] Vapi Tools Router` calls it fire-and-forget from Save Appointment (node `Send Confirmation`); `Check Booking Details` now also reads an optional `email` arg. Tested 2026-11-26 with a simulated book_inspection: APT-1795719343810 (test row, name `T11 Test Customer`), exec #51 success. Vapi side done 2026-11-27 via Composer: book_inspection has optional `email` param (not required), Ava prompt asks for email + spells it back, published v12. Real phone test passed 2026-11-27: APT-1795719949705, email spelled on the call reached the caller's inbox (`confirmation_sent_to` matches), Calendar event created, full street address captured. Known issue: speech-to-text misheard the street ("41 ERM Street" for "412 Elm Street"), so Ava should read the address back before booking
- [x] T12 24h reminder (email): workflow `[B3] 24h Reminder` id `IFhxmUKtxSrK0vuT` (published). Schedule daily 9:00 am, workflow timezone America/Chicago (~30 executions/month). Reads Appointments with status Booked and empty `reminder_sent_at` (new column), keeps slots that are tomorrow in Dallas time, emails `confirmation_sent_to` (test inbox fallback), writes `reminder_sent_at`. Tested 2026-11-28 exec #57 with test row `APT-T12-TEST` (safe to delete). SMS reminder to add after Twilio (T19)
- [ ] Fix after 2026-11-28 phone test (APT-1795883837247, financing answer passed: no rates quoted):
  - [x] Fix 2 score: `[A5]` now gives Cold only for out-of-DFW ZIP; isOwner=false (Vapi fills false when never asked) → Warm "Missing: owner confirmation". Tested exec #64 (Calls row `test-score-owner-unknown`, safe to delete), published
  - [ ] Fix 1 Ava prompt (via Vapi Composer): always ask "do you own the home?" and always ask for email before book_inspection (call on 2026-11-28 skipped both; confirmation went to the test-inbox fallback). Then one phone test
  - Fix 1 prompt change entered in Vapi Composer by user 2026-11-28; phone test pending (Vapi credits low)
- [x] T13 Reschedule form: workflow `[B3] Reschedule` id `Z1BVoDUfaYMCZ47N` (published), POST `abc/appointment` with action=reschedule from `book.html?appt=<id>`. Checks phone matches the row, new slot 12h+ ahead, 9 AM-4 PM, no clash; moves the Calendar event (creates one if missing), saves `slot_start`, `rescheduled_from` (new column), clears `reminder_sent_at` so [B3] 24h Reminder fires again, emails customer, replies `{ok,message}` shown on the page. action=book replies "call us" for now. Tested 2026-11-28: exec #65 wrong phone rejected, exec #66 moved APT-1795719343810 to Dec 2 11:00 AM. Browser test after push to GitHub Pages pending
- [x] T14 Photo upload → Drive: workflow `[C1] Crack Photo Upload` id `nA1eEH7M8IGaxvwW` (published), POST `abc/inspection-media` multipart from `upload.html?appt=<id>` (link already in the [A3] confirmation email). Checks appointment + phone, max 10 files, reuses or creates Drive folder `ABC Job <id> - <name>` in My Drive root (credential `Google Drive account` id `whcH16lSfmCv4Nva`), uploads files, writes `media_folder_id`, `media_folder_url`, `media_count`, `media_uploaded_at`, `media_notes` (new columns) on Appointments, replies `{ok,message}`, then emails the inspector (test inbox). upload.html shows the n8n reply and blocks >15 MB total. Tested 2026-11-29: exec #68 wrong phone rejected, exec #69 2 PNGs uploaded to folder 1nzVO2qO5d8lZC12Dz8aw2wVuUCE4IbFc on APT-1795719343810 + inspector email sent. Browser test after push pending
- [ ] T15 Proposal page link
- [ ] T16 Proposal follow-up
- [ ] T17 Review + referral
- [ ] T18–T20 Outbound call, SMS, reactivation (after Twilio)
- [ ] T21–T23 Export, demo videos, portfolio links
