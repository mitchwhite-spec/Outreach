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

## 1. Qualified meetings: Salesforce Event records (top priority; owner: BI, Hemant Singh)
- **Why:** SDRs are measured and comped on qualified meetings and opportunities. Opportunities are live already. Qualified meetings are not, because the Salesforce Genie space has no Event table, and `MEETING_DATE` / `MEETING_HELD_DATE` on opportunities are almost never filled.
- **Ask:** add the Event data behind the Qualified Mtg Databricks dashboard (Meeting Stage, Qualified Meeting Outcome, Qualified Meeting count, right person/influencer, current solution, use case, business pain, WhoId, WhatId/Opportunity, assigned SDR, AM) to the Salesforce Genie space. Or publish a Genie space over that dashboard's datasets and add it to claude.ai as a connector, the way Salesforce MCP is set up.
- **Until then:** import the qualified-meetings Salesforce report as CSV (`csv-templates/meetings.csv`).

## 2. Outreach sequence and step performance (needs Ops + BI)
- **Unlocks:** open, reply and meeting rates per sequence, shown next to the pipeline each one produced.
- **Ask:** a table per sequence (and per step) with sequence_id, sequence_name, owner, enabled, active_prospects, delivered, opened, clicked, replied, positive_replied, meetings_booked, last_used_at.
- **Until then:** CSV import (`csv-templates/outreach-sequence-stats.csv`).

## 3. Quota plan of record
- **Today:** loaded on the Goals tab from the quarterly quota sheet. If quotas also live in Anaplan or a Databricks table, exposing that table would make this automatic.

## 4. Salesforce Tasks (needs BI)
- **Unlocks:** "Summarize the last 3 interactions with [Account]" from real call notes and emails; account-level at-risk.
- **Ask:** add `sf_task` (WhoId, WhatId, AccountId, OwnerId, ActivityDate, Type, Subject, CallDisposition, CallDurationInSeconds, Description, Outreach sequence fields) to the genie space, or stand up a separate SDR space.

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
