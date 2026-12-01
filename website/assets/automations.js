/*
 * Single source of truth for all 23 automations.
 * Used by: roadmap.html (client-facing blueprint) and lab.html (test console).
 *
 * phase = recommended build order (1 = build first). Each phase reuses what the earlier one built.
 * webhook = key in ABC_CONFIG.WEBHOOKS that the Lab fires. "labEvent" = simulated backend event.
 */
window.ABC_AUTOMATIONS = [
  /* ───────────── A. AI VOICE AGENTS ───────────── */
  {
    id: "A1", cat: "AI Voice Agents", title: "24/7 Inbound Call Receptionist", phase: 2, level: "Intermediate",
    problem: "Calls after 5pm and on weekends go to voicemail, and most callers who reach voicemail call a competitor.",
    trigger: "Inbound call to the business number (Vapi phone number → assistant)",
    flow: [
      "Vapi assistant 'Ava' answers, identifies intent (new inspection, existing job, emergency, other)",
      "Tool lookup_customer → n8n Webhook → Google Sheets 'Leads' search by phone",
      "Tool check_availability / book_inspection → n8n → Google Calendar",
      "Vapi end-of-call-report → n8n → save transcript, summary, recording URL to Sheets",
      "n8n → Slack/Email to office with call summary"
    ],
    vapi: "Inbound assistant + function tools (server URL = n8n webhook)",
    tools: ["Vapi", "n8n", "Google Sheets", "Google Calendar", "Gmail/Slack"],
    webhook: "labEvent",
    sample: { event: "vapi.end_of_call_report", callId: "call_demo_001", customer: { number: "+12145550199" }, endedReason: "customer-ended-call", summary: "Caller noticed a stair-step crack in brick. Booked free inspection Tue 10am.", structured: { intent: "new_inspection", urgency: "normal" } }
  },
  {
    id: "A2", cat: "AI Voice Agents", title: "Automated Lead Qualification", phase: 2, level: "Intermediate",
    problem: "Inspectors waste trips on renters, out-of-area addresses and tyre-kickers.",
    trigger: "During any AI call (inbound or outbound)",
    flow: [
      "Assistant asks the qualification questions: owner or renter, ZIP in service area, foundation type, symptoms, timeline",
      "Vapi structured output extracts {isOwner, zip, foundationType, symptoms[], timeline}",
      "n8n Code node scores the lead (e.g. owner+in-area+symptoms = Hot)",
      "Update Sheets 'Leads'.score + .status, route Hot → booking, Cold → nurture (B2)"
    ],
    vapi: "Structured output on the assistant (create-structured-output skill)",
    tools: ["Vapi", "n8n", "Google Sheets"],
    webhook: "labEvent",
    sample: { event: "vapi.structured_output", callId: "call_demo_002", data: { isOwner: true, zip: "75040", foundationType: "slab", symptoms: ["sticking doors", "drywall cracks"], timeline: "this month" } }
  },
  {
    id: "A3", cat: "AI Voice Agents", title: "Direct Inspection Appointment Booking", phase: 2, level: "Intermediate",
    problem: "Back-and-forth phone tag to schedule an inspection loses leads.",
    trigger: "Caller agrees to an inspection during a Vapi call, or the website booking page",
    flow: [
      "Tool check_availability → n8n → Google Calendar free/busy for the next 5 business days",
      "Assistant offers 2 slots and the caller picks one",
      "Tool book_inspection → n8n → Calendar event + Sheets 'Appointments' row",
      "n8n → confirmation SMS (Twilio) + email (Gmail) with the photo upload link (C1)"
    ],
    vapi: "Function tools: check_availability, book_inspection (or Vapi's native Google Calendar tools)",
    tools: ["Vapi", "n8n", "Google Calendar", "Twilio", "Gmail"],
    webhook: "appointment",
    sample: { action: "book", name: "Maria Lopez", phone: "+12145550111", email: "maria@example.com", address: "412 Elm St, Garland, TX 75040", slotStart: "2026-11-18T10:00:00-06:00", source: "website" }
  },
  {
    id: "A4", cat: "AI Voice Agents", title: "Instant Speed-to-Lead Outbound Calling", phase: 1, level: "Beginner → Intermediate",
    problem: "Web leads called back hours later have gone cold. Calling within a minute books far more inspections.",
    trigger: "Website form submit → n8n Webhook 'abc/new-lead'",
    flow: [
      "Webhook receives lead (with consent = true) → Respond 200 immediately",
      "IF consent_ai_call = true AND inside calling hours (8am–9pm Central) → continue, else queue for morning",
      "Sheets: append lead (status = New)",
      "HTTP Request → POST https://api.vapi.ai/call {assistantId, phoneNumberId, customer.number, assistantOverrides.variableValues}",
      "Vapi end-of-call-report → n8n → update lead status (Booked / No answer / Not interested)"
    ],
    vapi: "Outbound assistant on an IMPORTED number (free Vapi numbers can't make outbound calls)",
    tools: ["Website", "n8n", "Vapi", "Twilio number", "Google Sheets"],
    webhook: "newLead",
    sample: { name: "Daniel Kim", phone: "+12145550123", email: "dan@example.com", zip: "75214", service: "Concrete Slab Foundation Repair", message: "Door won't close, crack over window", consent_ai_call: true, consent_sms: true, source: "website-hero-form" }
  },
  {
    id: "A5", cat: "AI Voice Agents", title: "Old Database Reactivation Calls", phase: 4, level: "Advanced",
    problem: "Hundreds of past estimates and old leads sit unused in a spreadsheet.",
    trigger: "Schedule 1st of the month 10 AM, or POST abc/reactivation-preview",
    flow: [
      "Read Leads, Appointments and Calls",
      "Keep only: consent_ai_call = true, not DNC, US number, not booked, no call in 30 days, lead older than 180 days",
      "8 AM to 9 PM in the recipient's time zone (area code), batch of 20; the rest is queued",
      "DRY RUN for now: office gets the call list. Free Vapi numbers are inbound only; with an imported number, POST api.vapi.ai/call per lead"
    ],
    vapi: "Batched POST /call once an outbound number is imported",
    tools: ["n8n", "Data tables", "Gmail", "Vapi (later)"],
    webhook: "reactivationPreview",
    sample: { olderThanDays: 7, includeTest: true, batchSize: 3 }
  },
  {
    id: "A6", cat: "AI Voice Agents", title: "Emergency Triage & Call Routing", phase: 3, level: "Intermediate",
    problem: "A real emergency (water flooding, a wall pulling away, gas smell) must reach a human now, not a booking slot.",
    trigger: "Caller describes an emergency on the AI line, or the website emergency form",
    flow: [
      "Assistant runs the triage questions. Gas smell or immediate danger → tell the caller to leave and call 911 or the gas utility first",
      "Structural/water emergency → Vapi Transfer Call tool → on-call manager (warm transfer with summary on Twilio)",
      "Transfer not answered → n8n → SMS + call the backup on-call person, log the incident",
      "Non-emergency → normal booking (A3)"
    ],
    vapi: "Transfer Call tool (warm-transfer-say-summary needs Twilio telephony)",
    tools: ["Vapi", "Twilio", "n8n", "Google Sheets"],
    webhook: "emergency",
    sample: { name: "Robert Hayes", phone: "+12145550177", address: "88 Oak Ln, Dallas, TX 75218", issue: "Water coming up through slab crack in kitchen", danger: false, source: "website-emergency" }
  },

  /* ───────────── B. COMMUNICATION & FOLLOW-UP ───────────── */
  {
    id: "B1", cat: "Communication & Follow-up", title: "Missed Call Text-Back", phase: 1, level: "Beginner",
    problem: "When the office line rings out, the caller gets nothing back.",
    trigger: "After every Vapi call ([A5] call log runs [B1]); test: POST abc/missed-call",
    flow: [
      "Missed = inbound call under 20 seconds, or no-answer / busy / silence time-out / error",
      "Look up the caller in Leads and Appointments (upcoming inspection?)",
      "Email the office: call back (lead, inspection, call summary)",
      "Email the caller (if known, not DNC): sorry we missed you + booking or reschedule link. SMS text-back after Twilio"
    ],
    vapi: "End-of-call report feeds it",
    tools: ["n8n", "Data tables", "Gmail"],
    webhook: "missedCall",
    sample: { customer_number: "+12145550123", ended_reason: "customer-ended-call", duration_sec: 9, call_type: "inboundPhoneCall" }
  },
  {
    id: "B2", cat: "Communication & Follow-up", title: "Multi-Channel Lead Nurture (SMS, Email, WhatsApp)", phase: 3, level: "Intermediate",
    problem: "Leads that didn't book get one call and are then forgotten.",
    trigger: "Schedule daily 10:30 AM",
    flow: [
      "Leads that did not book get 3 emails: day 1 (Blackland clay), day 3 (5 signs checklist), day 7 (last note)",
      "Before each email: skip if booked, DNC, opted out, closed, or no email",
      "Every email has a Stop link (abc/nurture-stop) that sets nurture_optout",
      "SMS and WhatsApp steps after Twilio / Meta WhatsApp Cloud API"
    ],
    vapi: "—",
    tools: ["n8n", "Data tables", "Gmail"],
    webhook: "labEvent",
    sample: { event: "nurture.start", leadId: "L-1007" }
  },
  {
    id: "B3", cat: "Communication & Follow-up", title: "Appointment Reminders & Rescheduling", phase: 2, level: "Beginner",
    problem: "Homeowners forget the inspection, so the inspector drives out to an empty house.",
    trigger: "Schedule Trigger every hour → Calendar events starting in 24h and in 2h",
    flow: [
      "Google Calendar: get events in window → match Sheets 'Appointments'",
      "SMS reminder with a reschedule link (website/book.html?appt=…)",
      "Reschedule form → Webhook 'abc/appointment' action=reschedule → move the Calendar event → confirm",
      "Optional: Vapi reminder call if the SMS gets no reply"
    ],
    vapi: "Optional scheduled reminder call (POST /call supports scheduling)",
    tools: ["n8n", "Google Calendar", "Twilio", "Website"],
    webhook: "appointment",
    sample: { action: "reschedule", appointmentId: "APT-2041", phone: "+12145550111", newSlotStart: "2026-11-19T14:00:00-06:00", reason: "Work conflict" }
  },
  {
    id: "B4", cat: "Communication & Follow-up", title: "Unsold Estimate / Quote Follow-up Sequence", phase: 3, level: "Intermediate",
    problem: "Most estimates are never followed up, and that is money left on the table.",
    trigger: "Proposal status = Sent and not signed after 2 days (daily Schedule Trigger)",
    flow: [
      "Day 2 SMS: 'Any questions on your proposal?' + link",
      "Day 5 AI call: answers FAQs (warranty, timeline, financing) and offers a callback from the estimator",
      "Day 10 Email: case study + financing option (B5)",
      "Stop on: signed, declined or opt-out"
    ],
    vapi: "Outbound follow-up assistant with proposal variables",
    tools: ["n8n", "Twilio", "Vapi", "Gmail", "Google Sheets"],
    webhook: "labEvent",
    sample: { event: "estimate.followup_due", proposalId: "P-3301", daysSinceSent: 5, amount: 8450, phone: "+12145550188" }
  },
  {
    id: "B5", cat: "Communication & Follow-up", title: "Financing Options Follow-up", phase: 4, level: "Intermediate",
    problem: "Price is the #1 objection, and many homeowners don't know financing exists.",
    trigger: "Proposal page 'Ask about financing' button, or a financing intent detected on a call",
    flow: [
      "Webhook 'abc/financing-interest' → Sheets tag lead 'Financing'",
      "Email/SMS with the lender's application link (the company's real financing partner)",
      "Task for the estimator: call within 1 business day",
      "Never quote rates or approval. Only the lender can do that"
    ],
    vapi: "Assistant may say financing is available but must not promise terms",
    tools: ["Website", "n8n", "Gmail", "Twilio"],
    webhook: "financing",
    sample: { proposalId: "P-3301", name: "Daniel Kim", phone: "+12145550123", email: "dan@example.com", amount: 8450, preferredContact: "sms" }
  },

  /* ───────────── C. PRE-INSPECTION & SALES ───────────── */
  {
    id: "C1", cat: "Pre-Inspection & Sales Ops", title: "Pre-Inspection Crack Photo/Video Collection", phase: 2, level: "Intermediate",
    problem: "The inspector arrives blind. Photos beforehand let them bring the right tools and a better estimate.",
    trigger: "Upload page (website/upload.html) linked in the booking confirmation",
    flow: [
      "Webhook (multipart, Binary Property enabled) receives files + appointmentId",
      "Google Drive: create folder /Jobs/<appointmentId>/ and upload files",
      "Optional: AI vision node describes each photo (crack type, width, location)",
      "Sheets: save Drive folder link to the appointment. Notify the inspector"
    ],
    vapi: "—",
    tools: ["Website", "n8n", "Google Drive", "OpenAI/Claude vision (optional)"],
    webhook: "inspectionMedia",
    sample: { appointmentId: "APT-2041", phone: "+12145550111", locations: ["exterior brick", "interior drywall"], notes: "Crack wider at top", files: "(multipart files)" }
  },
  {
    id: "C2", cat: "Pre-Inspection & Sales Ops", title: "Automated Property Data Lookup", phase: 3, level: "Intermediate",
    problem: "Estimators manually look up year built, square footage and foundation type before each visit.",
    trigger: "New appointment booked (A3 calls it), or POST abc/property-lookup",
    flow: [
      "HTTP Request → US Census Geocoder: address → lat/lon, county (free, no key)",
      "HTTP Request → USDA Soil Data Access: soil map unit + shrink-swell (LEP %) — expansive clay risk",
      "HTTP Request → FEMA flood zone (NFHL layer)",
      "Save on the Appointments row + email the inspector a briefing with map, Street View and county appraisal links",
      "Fallback when no match: flag 'manual lookup' (year built / sq ft stay a manual appraisal-district lookup)"
    ],
    vapi: "—",
    tools: ["n8n", "US Census Geocoder", "USDA Soil Data Access", "FEMA NFHL", "Gmail"],
    webhook: "labEvent",
    sample: { event: "property.lookup", appointmentId: "APT-2041", address1: "412 Elm St", address2: "Garland, TX 75040" }
  },
  {
    id: "C3", cat: "Pre-Inspection & Sales Ops", title: "Instant On-Site Proposal & Contract Generation", phase: 4, level: "Advanced",
    problem: "Proposals typed up at the office days later lose deals. The client wants them signed at the kitchen table.",
    trigger: "Inspector submits an on-site form (n8n Form Trigger or a tablet form): line items + photos",
    flow: [
      "Code node: compute totals (piers × unit price, drainage, permit fee)",
      "Save the proposal (Proposals table) with a private key",
      "Email the homeowner a private link: proposal.html?id=…&k=… (scope, total, deposit)",
      "The page loads the proposal from n8n; sign + deposit are handled by C4"
    ],
    vapi: "—",
    tools: ["n8n Form", "Data tables", "Gmail", "Website"],
    webhook: "proposal",
    sample: { action: "accept", proposalId: "P-3301", name: "Daniel Kim", amount: 8450, deposit: 2112.5 }
  },
  {
    id: "C4", cat: "Pre-Inspection & Sales Ops", title: "E-Signature & Deposit Collection", phase: 4, level: "Advanced",
    problem: "Signed paper contracts get lost, and nobody knows when a deposit has landed.",
    trigger: "Homeowner signs on the proposal page; office records the deposit on an n8n form",
    flow: [
      "Proposal page sign form: full name + 'I own this property' + e-sign consent → n8n checks the private key and status",
      "Agreement PDF (Drive temp Doc → PDF) with name, time and IP; saved to Drive, emailed to the homeowner; proposal Signed (B4 follow-ups stop)",
      "Office 'Deposit received' form: proposal must be Signed and the amount must cover the deposit → status Sold, new job id",
      "Calls D3 (permit + Texas811) automatically and emails the homeowner a receipt. Card payments: add the client's Stripe/Square later"
    ],
    vapi: "—",
    tools: ["n8n", "Data tables", "Google Drive (PDF)", "Gmail", "n8n Form"],
    webhook: "proposalSign",
    sample: { proposalId: "P-LAB-3301", k: "<private key from the proposal email>", signerName: "Lab Test Owner", isOwner: "true", agree: "true" }
  },

  /* ───────────── D. FIELD & DISPATCH ───────────── */
  {
    id: "D1", cat: "Field & Dispatch", title: "Smart Inspector Routing & Dispatch", phase: 5, level: "Advanced",
    problem: "Inspectors zig-zag across DFW, so fewer inspections fit in a day.",
    trigger: "Schedule Trigger 6pm daily (plan tomorrow)",
    flow: [
      "Get tomorrow's booked appointments (Appointments table), in time order",
      "Code node: miles + estimated drive time between stops from the C2 lat/lon; warn when a gap is shorter than the drive",
      "Email the inspector the day: stops, phone, map links, soil/flood prep, photo links, one Google Maps route link",
      "No inspections tomorrow = no email. Next: several inspectors + home bases, real drive times (Routes API)"
    ],
    vapi: "—",
    tools: ["n8n", "Data tables", "Gmail", "Google Maps links"],
    webhook: "labEvent",
    sample: { event: "dispatch.plan", date: "2026-11-18", inspectors: ["Mike", "Sara"], appointments: 7 }
  },
  {
    id: "D2", cat: "Field & Dispatch", title: "\"Inspector On The Way\" Live SMS Tracking", phase: 3, level: "Beginner",
    problem: "'When will they get here?' calls flood the office.",
    trigger: "Inspector taps On my way / Arrived in the D1 route email (GET abc/on-the-way)",
    flow: [
      "Link key = the appointment's Calendar event id; only today's booked inspections",
      "ETA from the D1 drive estimate; the same step is not re-sent within 10 minutes",
      "Email the homeowner: on the way (ETA) or arrived + track.html status link",
      "No email on file: the office is asked to call. SMS after Twilio"
    ],
    vapi: "—",
    tools: ["n8n", "Data tables", "Gmail", "Website"],
    webhook: "labEvent",
    sample: { event: "inspector.on_the_way", appointmentId: "APT-2041", eta: 25 }
  },
  {
    id: "D3", cat: "Field & Dispatch", title: "Automated Permit & Utility Marking Requests", phase: 5, level: "Advanced",
    problem: "Digging without an 811 ticket breaks Texas law and is dangerous. Missed permits delay jobs.",
    trigger: "Job status = Sold (C4)",
    flow: [
      "Job sold: Jobs row → status Permitting, city read from the address, private job page link for the office",
      "Email the permit coordinator: 811 window (2 to 14 days before digging, weekends/holidays skipped), city permit task, job packet",
      "Job page: save the 811 ticket (legal start = +2 business days), confirm utilities marked after that, save the permit number",
      "All 3 done → status 'Ready to schedule' (D4 gate) + email. Every morning 8 AM: digest of jobs still waiting, dig dates at risk first"
    ],
    vapi: "—",
    tools: ["n8n", "Data tables", "Gmail", "Website job page"],
    webhook: "jobSold",
    sample: { jobId: "J-LAB-5502", name: "Lab Test Customer", phone: "+12145550123", address: "412 Elm St, Garland, TX 75040", plannedDigDate: "2026-12-15", workDone: "8 steel push piers", isTest: true }
  },
  {
    id: "D4", cat: "Field & Dispatch", title: "Crew Scheduling & Material Ordering Alerts", phase: 5, level: "Advanced",
    problem: "Crews show up without enough piers or concrete, and the job slips a day.",
    trigger: "Permits + 811 cleared",
    flow: [
      "Office picks the crew date on the job page (only after D3 says Ready to schedule): weekday, 2+ business days away, not before the 811 legal start",
      "Code node: material list from the pier count (tube sections, brackets, shims, concrete; estimate rules)",
      "Calendar event 8-5 for the crew. Emails: supplier PO (delivery the business day before), crew lead, homeowner job date",
      "Daily 4 PM: reminder to the crew lead for tomorrow (address, 811 ticket, permit, load list). Slack/SMS swapped for email"
    ],
    vapi: "—",
    tools: ["n8n", "Data tables", "Gmail", "Google Calendar"],
    webhook: "crewSchedule",
    sample: { job: "J-LAB-5502", k: "<ops key from the D3 email>", crewDate: "2026-12-16", crewLead: "Mike", piers: 12 }
  },

  /* ───────────── E. POST-JOB & RETENTION ───────────── */
  {
    id: "E1", cat: "Post-Job & Retention", title: "Automated Invoicing & Payment Reminders", phase: 4, level: "Intermediate",
    problem: "Final invoices go out late and unpaid balances aren't chased.",
    trigger: "Job status = Completed",
    flow: [
      "Next morning: invoice for the balance (total − deposit) with a private invoice page link",
      "Schedule daily: unpaid invoices → reminders at day 3, 7 and 14 (email now, SMS after Twilio)",
      "Office marks the final payment (E3 form) → status Paid → warranty certificate. Card payment link: client's Stripe/Square later"
    ],
    vapi: "Optional polite reminder call",
    tools: ["n8n", "Data tables", "Gmail", "Website"],
    webhook: "labEvent",
    sample: { event: "job.completed", jobId: "J-5502", total: 8450, depositPaid: 2112.5, email: "dan@example.com" }
  },
  {
    id: "E2", cat: "Post-Job & Retention", title: "Google Review & Referral Requests", phase: 2, level: "Beginner",
    problem: "Happy customers rarely leave reviews unless asked, and local search ranking depends on reviews.",
    trigger: "Invoice paid (E1) + 1 day",
    flow: [
      "SMS + email to EVERY customer with the same Google review link (no 'happy-only' filter)",
      "review.html also offers a separate private feedback form and a referral form",
      "Private feedback → Webhook → alert the owner within 1 hour",
      "Referral → new lead (A4) with referredBy"
    ],
    vapi: "—",
    tools: ["n8n", "Twilio", "Gmail", "Website"],
    webhook: "review",
    sample: { jobId: "J-5502", name: "Daniel Kim", rating: 4, feedback: "Crew was great, cleanup could be better", wantsCallback: false }
  },
  {
    id: "E3", cat: "Post-Job & Retention", title: "Warranty Certificate Delivery", phase: 4, level: "Intermediate",
    problem: "Lifetime transferable warranties are a selling point, but certificates are made by hand (or never).",
    trigger: "Invoice paid (E1)",
    flow: [
      "Google Docs: copy the 'Warranty Template' and replace {{name}}, {{address}}, {{piers}}, {{date}}, {{certNo}}",
      "Google Drive: export as PDF → store in /Jobs/<jobId>/",
      "Gmail: send the PDF to the homeowner. Sheets: save the cert number (for transfers on resale)"
    ],
    vapi: "—",
    tools: ["n8n", "Google Docs", "Google Drive", "Gmail"],
    webhook: "labEvent",
    sample: { event: "warranty.issue", jobId: "J-5502", name: "Daniel Kim", address: "412 Elm St, Garland, TX 75040", piers: 12 }
  },
  {
    id: "E4", cat: "Post-Job & Retention", title: "Annual Sump Pump / Drainage Maintenance Reminders", phase: 3, level: "Beginner",
    problem: "Repeat maintenance revenue is forgotten, and neglected drainage voids warranty conditions.",
    trigger: "Daily Schedule Trigger: customers whose job anniversary is in 14 days",
    flow: [
      "Sheets: filter maintenance_opt_in = true AND anniversary in 14 days",
      "SMS + email: 'Time for your annual drainage check' + booking link",
      "No booking in 7 days → optional AI reminder call (consent required)"
    ],
    vapi: "Optional outbound reminder",
    tools: ["n8n", "Google Sheets", "Twilio", "Gmail", "Website"],
    webhook: "maintenance",
    sample: { name: "Daniel Kim", phone: "+12145550123", email: "dan@example.com", address: "412 Elm St, Garland, TX 75040", hasSumpPump: true, preferredMonth: "March" }
  }
];
