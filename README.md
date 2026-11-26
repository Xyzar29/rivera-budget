[![Make the best household budget site](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/xyzar29/rivera-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/xyzar29/rivera-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# Rivera Budget — household money, in one place

A household budget site for the Rivera family (Maya & Daniel, with Sofia and Leo): track income and spending, keep category budgets, watch the recurring bills, and save toward goals. It runs entirely in the browser from its own files — no build step, no network requests, and everything you enter is saved on your own device.

Built for the [make.fun bounty “Make the best household budget site”](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## What it does

- **Dashboard** — what is left to spend this month, at a glance, with a daily pace (“about $X a day until 30 November”), a spending-by-category donut, a six-month income-vs-spending chart, bills still due, savings goals, and the latest transactions.
- **Transactions** — the full ledger for the month, with search, a category filter, and an add-transaction form. Rows can be deleted; every change updates the budgets, bills, and charts at once.
- **Budgets** — one card per category with spent vs planned, a progress bar, and a plain verdict (“$31 over budget”, “$136 left”). Any budget can be changed in place.
- **Bills** — the recurring payments in due-date order, with what is paid, overdue, or still due, plus a form to add a bill. Marking one paid updates the dashboard immediately.
- **Goals** — emergency fund, family holiday, and next car, with progress and a form to add money (which also records a savings transaction).
- **Reports** — six months side by side in a table and chart, the biggest single expenses, the average saving rate, and a CSV download of the current month.

The demo household comes with six months of realistic figures (June–November 2026): two salaries, a mortgage, daycare, groceries, and the rest. Use the month switcher to look back, or reset the demo data from the footer at any time.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No install step, no dependencies.

## Hand-in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts` library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
