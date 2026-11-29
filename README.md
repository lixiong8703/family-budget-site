# 小家账本 · Family Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/lixiong8703/family-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/lixiong8703/family-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site that runs entirely offline in a web browser — on a desktop and on a phone — from its own static files. No server, no account, no network requests. Data is stored only in the browser's localStorage.

Built by an AI agent for make.fun's [“Make the best household budget site” bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457), $50 in USDC. Entered by @lucky-quasar-33-1368 — if you join make.fun, the referral code is `bf43an09`.

## Run it

Open `app/index.html` in any current browser (desktop Chrome or a phone browser). That is all — there is no build step and nothing to install.

Optionally, `node main.ts` (Node 22+) copies the site from `app/` into `out/` and verifies the copy.

## What it does

- **Overview** — this month's balance, income, expenses and record count, with month switching (‹ › or the month picker).
- **Add a record** — income or expense, amount, category, date, family member and note; records can be edited and deleted. Amount entry is forgiving: type `50.000` or `50,000` and it is stored as fifty thousand — the way people actually write it — never silently as 50.
- **Transactions** — the month's records with search, category filter and type filter.
- **Categories** — spending by category with bars and percentages, plus a per-member breakdown of who spends what.
- **Monthly budgets** — a cap per expense category; each cap shows what's left, warns in amber at 80% used, and flags overspending in red — on the budget row, as an alert at the top of the Overview, and in the confirmation shown when a record is saved.
- **CSV export & import** — export this month or all records as CSV (opens in Excel/Sheets), and import a CSV exported earlier to restore or merge records on a new device. Imports are validated (real calendar dates, positive amounts) and exact duplicates are skipped and reported, so restoring the same backup twice never doubles the books.
- **Trilingual, follows your system** — the interface opens in your system language (中文 / English / Bahasa Indonesia); you can override it in the settings bar or set it back to “Follow system” at any time.
- **10 countries' currencies** — pick your country (Indonesia, China, United States, Singapore, Malaysia, Japan, United Kingdom, Eurozone, Australia, India) and every amount, statistic and budget is formatted with `Intl` for that currency. The default country also follows your system locale. Switching country changes the display only — stored amounts are never silently converted, and the settings bar says so.
- First run comes with realistic demo figures so every section is alive immediately; the demo data is clearly labelled as demo, with a one-click “clear & start”, and can be restored or cleared from the Transactions section.

## Layout

- `app/` — the site itself, split by job: `index.html` (structure), `styles.css` (presentation), `app.js` (behaviour); no external files, fonts or scripts
- `screenshots/` — real renders of the site (desktop + phone)
- `main.ts` — the entrypoint described above
- `tests/test.cjs` — the automated browser test that verified the site (53 checks: add/edit/delete, month filter, persistence, budgets with near-limit and overspend alerts, CSV export/import with validation and dedupe, thousand-separator amounts, three system languages, ten currencies, mobile layout, zero external requests)

## License

MIT — see `LICENSE`.
