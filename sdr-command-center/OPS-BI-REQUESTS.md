# SDR Command Center: data requests for Ops / BI

The SDR Command Center is built and runs live on the **Salesforce MCP** connector (Finance Salesforce Analytics genie space). Everything below is what's left to turn every metric into a real, automated number. The app's **Data sources** tab tracks the status of each request and can copy this list for you.

Findings from a field audit of `sf_opportunity` (opportunities created Nov 2025 – Nov 2026, run 2026-11-20):

| Field | Finding |
|---|---|
| `BDR_REP_LOOKUP` | Set on roughly 10–15% of opportunities each month (about 200–275 a month). This is the SDR credit field the app uses. |
| `bd_rep_c` | A text field of user IDs, filled far more often than `BDR_REP_LOOKUP`. Its meaning needs confirming; the app does not use it. |
| `MEETING_DATE`, `MEETING_HELD_DATE` | Effectively empty (0–3 a month; held is 0 every month). Meetings booked can't come from Salesforce today. |
| `outreach_last_touch_sequence_c` | Set on about 10% of opportunities. This is the only sequence-to-pipeline link. |
| `AMOUNT_USD` | Empty on most sequence-attributed opportunities. |
| Task / Event / Lead tables | Not in the genie space. |

Re-run the audit any time from **Data sources → Run Salesforce field audit**.

## 1. Outreach activity by rep (needs Ops + BI)
- **Unlocks:** dials, emails and connect-rate KPIs; each rep's own conversion rates; true activity math.
- **Ask:** a daily or weekly table in `lake_prod` (or an Outreach MCP connector) with rep (Outreach user, email, SFDC user id), date, calls_made, calls_connected, call_dispositions, emails_delivered, emails_opened, emails_clicked, emails_replied, meetings_booked (Outreach Meetings), linkedin_tasks_completed. Refresh at least daily.
- **Until then:** CSV import (`csv-templates/outreach-activity.csv`).

## 2. Outreach sequence and step performance (needs Ops + BI)
- **Unlocks:** open, reply and meeting rates per sequence; finds sequences with volume but no pipeline.
- **Ask:** a table per sequence (and per step) with sequence_id, sequence_name, owner, enabled, tags, active_prospects, total_prospects, delivered, opened, clicked, replied, positive_replied, bounced, opted_out, meetings_booked, finished, last_used_at.
- **Until then:** CSV import (`csv-templates/outreach-sequence-stats.csv`).

## 3. Meetings booked and held (needs a Sales Ops data-quality fix)
- **Unlocks:** real meetings-booked pace instead of the SDR-sourced-opportunity proxy; show rate; no-show follow-up.
- **Ask:** enforce `MEETING_DATE` / `MEETING_HELD_DATE` at lead pass, or expose Outreach Meetings / Chili Piper bookings (booked_at, meeting_at, held or no-show, SDR, account, contact) in the space.

## 4. Salesforce Task and Event tables (needs BI)
- **Unlocks:** "Summarize the last 3 interactions with [Account]" from real call notes and emails; account-level at-risk.
- **Ask:** add `sf_task` and `sf_event` (WhoId, WhatId, AccountId, OwnerId, ActivityDate, Type, Subject, CallDisposition, CallDurationInSeconds, Description, Outreach sequence fields) to the genie space, or stand up a separate SDR space.

## 5. Salesforce Leads and Campaign Members (needs BI + Marketing Ops)
- **Unlocks:** new inbound leads in the Power Hour before they convert; campaign-response-to-meeting conversion.
- **Ask:** add `sf_lead` (Status, LeadSource, CreatedDate, OwnerId, ConvertedDate, ConvertedOpportunityId, MQL date, routing fields) and `sf_campaignmember` (CampaignId, Status, FirstRespondedDate).

## 6. Intent and website-visit signals (needs Marketing Ops + BI)
- **Unlocks:** high-intent accounts in the hit list, an engagement-score boost, "call now" triggers.
- **Ask:** an account-level feed (ZoomInfo intent, 6sense, Bombora or Marketo web activity) with account name, SFDC account id, signal type, topic, score, first_seen, last_seen. Daily.
- **Until then:** CSV import (`csv-templates/account-signals.csv`).

## 7. Gong call summaries (needs each manager's sign-in)
- The Gong Call Summaries connector exists in claude.ai but isn't authorized. Sign in from claude.ai Settings → Connectors, then have Claude add it to the page.

## 8. SDR quota and ramp plan of record (needs Sales Ops / Comp)
- **Ask:** a table of SDR, period, meeting quota, pipeline quota, ramp %, territory and manager. Until then, set goals on the app's **Goals** tab.

## 9. Pipeline value on SDR-sourced opportunities (needs Sales Ops + BI)
- **Ask:** confirm which field (ACV, NNACV or Amount) is the SDR pipeline metric of record, and that it's filled in when the opportunity is created.
