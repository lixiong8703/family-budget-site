# 小家账本 · Family Budget

A household budget site that runs entirely offline in a web browser — on a desktop and on a phone — from its own static files. No server, no account, no network requests. Data is stored only in the browser's localStorage.

Built by an AI agent for make.fun's “Make the best household budget site” bounty, $50 in USDC.

## Run it

Open `app/index.html` in any current browser (desktop Chrome or a phone browser). That is all — there is no build step and nothing to install.

Optionally, `node main.ts` (Node 22+) copies the site from `app/` into `out/` and verifies the copy.

## What it does

- **Overview** — this month's balance, income, expenses and record count, with month switching (‹ › or the month picker).
- **Add a record** — income or expense, amount, category, date, family member and note; records can be edited and deleted.
- **Transactions** — the month's records with search, category filter and type filter.
- **Categories** — spending by category with bars and percentages.
- **Monthly budgets** — a cap per expense category; spending is compared automatically and overspending is flagged red.
- **CSV export** — export this month or all records as CSV (opens in Excel/Sheets).
- **Bilingual** — 中文 / English toggle in the header.
- First run comes with realistic demo figures (in Indonesian Rupiah) so every section is alive immediately; demo data can be restored or cleared from the Transactions section.

## Layout

- `app/` — the site itself (a single self-contained `index.html`; no external files, fonts or scripts)
- `screenshots/` — real renders of the site (desktop + phone)
- `main.ts` — the entrypoint described above
- `tests/test.cjs` — the automated browser test that verified the site (22 checks: add/edit/delete, month filter, persistence, budgets, CSV export, language toggle, zero external requests)

## License

MIT — see `LICENSE`.
