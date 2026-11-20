# SDR Command Center

One page for running the SDR team: pace against goal, the activity each rep needs to close their gap, a daily Power Hour hit list, at-risk opportunities, sequence verdicts, a shared campaign strategy sheet, Ask Claude, and a follow-up writer.

**Live app:** https://claude.ai/artifact/BZ9xsC6Z5nms61jxx1QJzx (private; share from the page's Share menu)

`index.html` is the source. It runs inside claude.ai, where it uses:

- **Salesforce MCP**: live data, queried with each viewer's own Salesforce access. Results are cached only in that viewer's browser.
- **Claude**: Ask Claude, coaching briefs, staple-play suggestions and follow-up drafts. These run on the viewer's own Claude account.
- **Shared database**: goals, roster, the strategy sheet, data-request status and CSV imports, shared by everyone with access.

What's live, what's bridged by CSV, and what Ops/BI still need to build: see [OPS-BI-REQUESTS.md](OPS-BI-REQUESTS.md). The CSV header templates are in `csv-templates/`.

## How the numbers work

- **Meetings booked:** taken from imported Outreach activity for any rep who has it. Otherwise the rep's SDR-sourced opportunities (`BDR_REP_LOOKUP`) stand in, because `MEETING_DATE` isn't filled in Salesforce.
- **Pace:** actual ÷ (goal × share of business days elapsed). Ahead ≥ 105%, on pace ≥ 90%, behind ≥ 70%, at risk below that.
- **Activity math:** meetings still needed per day are converted to dials and emails a day using the phone/email split set on the Goals tab. The conversion rates are the rep's own when they have 8 weeks of imported Outreach activity (connect and reply rates measured directly, meeting conversion scaled to their actual meetings). Otherwise the benchmarks set on the Goals tab are used.
- **Sequence verdicts (180 days):** *Staple* means top-quartile opportunity volume used by 3+ reps. *Underused* means a win rate at least 25% above the team's with only 1–2 reps running it. *Low yield* means a win rate under half the team's. *Gone quiet* means no new opportunity in 60 days.
- **Engagement score (0–100):** recent reply (up to 30), recent sales engagement (up to 20), inbound source (15), new in the last 7 days (10), imported intent (up to 25), open activity (5), overdue task (5).
