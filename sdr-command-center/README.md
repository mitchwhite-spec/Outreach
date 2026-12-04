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
- **Rep view:** opens on the signed-in SDR when their claude.ai name matches the roster; anyone can pick another SDR. Under *Territory & strategy*, each SDR lists their assigned AMs and each AM's top accounts, typed in or suggested from Salesforce by open pipeline and last-12-month wins. Each account gets tagged with team initiatives (PQC, TLM, C2PA and AI Trust by default; editable). Each initiative gets the sequences that carry it, suggested by keyword and ranked by sequence score. *Copy plan* gives Markdown, and *Add to strategy sheet* creates one play per initiative. *Scorecard* holds the quota view. *Leads* lists leads in the SDR's name with a next step for each (call now, untouched, follow up). It shows clearly labeled demo leads until real ones exist. Real leads come from an imported Salesforce leads report (Data sources). *Check Salesforce* also pulls contacts in the SDR's name that carry a lead status, and Lead records once a Lead table is added to the Salesforce Genie space.
- **Roll-ups:** the header selector scopes every tab to the whole team, one manager's team, a segment, a region or a single rep. The Pace tab rolls quota up by segment, manager or region.
- **Sequences:** split into Outbound, Inbound and Unclassified tabs by name. IB / Inbound / In means inbound, and OB / Outbound / Out means outbound. The explicit tokens (IB, OB, Inbound, Outbound) win over In/Out; when a name has neither, the Outreach tag decides. Each tab is scored only against its own motion.
- **Sequence score (0–100):** pipeline first: opportunities credited to the sequence as last touch in the last 180 days (35) and wins (15). Then Outreach reply rate (35, discounted below 200 delivered) and list health from bounces and opt-outs (15).
- **Sequence verdicts:** *Proven*, *Underused*, *Replies, no pipeline*, *Converts, few replies*, *Low response* (still running), *Retire*, *Deliverability*, *Gone quiet*, *Steady* and *Too early*. Bounce rates above 12% and opt-out rates above 3% show as warning badges.
- **Outreach stats:** upload the full Sequence Stats export on the Data sources tab. Each upload replaces the previous snapshot.
- **Sequence search:** typing a keyword expands to its whole keyword group. "PQC", "post quantum cryptography" and "quantum" all match PQC, post quantum, quantum safe, QS360, WQRD and so on. Words AND together, `OR` matches either, `-word` excludes (only `-<group name>` excludes a whole group), `"quotes"` match an exact phrase. Filters: `motion:`, `region:`, `owner:`, `is:` (verdict), `score:` (minimum) and `active:yes`. Keyword groups are editable by the team under the search box, and the Rep view's initiative sequence suggestions use the same groups.
