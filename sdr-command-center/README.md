# SDR Command Center

One page for running the SDR team: pace against goal, the activity each rep needs to close their gap, a daily Power Hour hit list, at-risk opportunities, sequence verdicts, a shared campaign strategy sheet, Ask Claude, and a follow-up writer.

**Live app:** https://claude.ai/artifact/BZ9xsC6Z5nms61jxx1QJzx (private; share from the page's Share menu)

`index.html` is the source. It runs inside claude.ai, where it uses:

- **Salesforce MCP**: live data, queried with each viewer's own Salesforce access. Results are cached only in that viewer's browser.
- **Claude**: Ask Claude, coaching briefs, staple-play suggestions and follow-up drafts. These run on the viewer's own Claude account.
- **Shared database**: goals, roster, the strategy sheet, data-request status and CSV imports, shared by everyone with access.

What's live, what's bridged by CSV, and what Ops/BI still need to build: see [OPS-BI-REQUESTS.md](OPS-BI-REQUESTS.md). The CSV header templates are in `csv-templates/`.

## How the numbers work

- **Quota is two numbers per SDR per quarter:** qualified meetings and SDR-sourced opportunities. Load them on the Goals tab by pasting the quarterly quota sheet. A "- Manager" row sets the manager for the reps below it, "Ent / Corp / Inb" sets the segment, and "RAMP" marks a rep as ramping.
- **Opportunities:** live from Salesforce, counting opportunities created in the period with the SDR in `BDR_REP_LOOKUP`.
- **Qualified meetings:** these come from Salesforce Event records (Meeting Stage, Qualified Meeting Outcome), which the Salesforce connector can't see yet. Until BI exposes them, import the qualified-meetings Salesforce report as CSV on the Data sources tab. A meeting counts as qualified when its Qualified Meeting count is 1, or when its outcome starts with "Good Lead".
- **Meetings to set:** a planning benchmark, not a quota. It is the qualified meetings still needed ÷ the qualification rate: 80% by default (editable on the Goals tab), or the rep's own rate once they have 8+ imported meetings.
- **Pace:** actual ÷ (quota × share of business days elapsed). Ahead ≥ 105%, on pace ≥ 90%, behind ≥ 70%, at risk below that. A rep's overall status is the worse of their two quotas.
- **Roll-ups:** the header selector scopes every tab to the whole team, one manager's team, a segment, a region or a single rep. The Pace tab rolls quota up by segment, manager or region.
- **Sequence verdicts (180 days):** *Staple* means top-quartile opportunity volume used by 3+ reps. *Underused* means a win rate at least 25% above the team's with only 1–2 reps running it. *Low yield* means a win rate under half the team's. *Gone quiet* means no new opportunity in 60 days.
