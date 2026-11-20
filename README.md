# Outreach

## ZoomInfo contact export

`zoominfo-export.js` opens a ZoomInfo people search in Chrome, selects contacts, exports them as CSV, and saves the file to `~/Downloads`. Run it on your own computer; it uses your ZoomInfo login.

### Setup (once)

```sh
npm install
```

Paste your ZoomInfo search URL into `search-url.txt` in this folder (it is gitignored, so it stays local).

### Run

```sh
npm run export                 # 100 contacts, starting at result 1
npm run export -- --count 50   # a different amount
npm run export -- --page 2     # with 100 per page, results 101-200
```

The first run opens a fresh Chrome window: log in to ZoomInfo there. The login is kept in `.zoominfo-profile/` for later runs.

If the script can't find a button (ZoomInfo changes its UI), it says so. You can finish that step yourself in the same window; the download is still saved to `~/Downloads` as `zoominfo-contacts-<timestamp>.csv`.

Exports use ZoomInfo export credits.

Without Google Chrome installed, run `npx playwright install chromium` and pass `--browser chromium`.

## SDR Command Center

A team dashboard for SDR pace, activity math, Power Hour, sequences and campaign strategy, live on Salesforce. See [sdr-command-center/README.md](sdr-command-center/README.md), and [sdr-command-center/OPS-BI-REQUESTS.md](sdr-command-center/OPS-BI-REQUESTS.md) for the data feeds still needed.
