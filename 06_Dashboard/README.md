# ForecastIQ — Used-Car CPI Intelligence Dashboard

ForecastIQ is a React dashboard for exploring historical U.S. Used Cars and Trucks Consumer Price Index (CPI) data, reviewing time-series model results, and viewing a 12-month forecast.

The complete research workflow, data sources, methods, results, and limitations are documented in the [project README](../README.md).

## Dashboard features

1. **Overview** — Summary metrics and the long-run CPI trajectory.
2. **Historical & EDA** — Explore the observed CPI history and its behavior over time.
3. **Model Lab** — Review the forecasting model and evaluation results.
4. **Backtesting** — Explore the rolling-origin leaderboard, forecast comparisons, fold and origin metrics, and ARIMA stability diagnostics.
5. **Forecast Explorer** — Compare final holdout results and view the forward 12-month SARIMA forecast with its confidence interval.
6. **Data Explorer** — Inspect the compiled project data.
7. **Methodology & Provenance** — Read about the analysis and the data's source.

The Backtesting Explorer loads the five supplied rolling-origin CSVs from `public/data/`. It excludes the invalid ARIMA aggregate from substantive leaderboard rankings while retaining its all-zero final-fold diagnostic. Rolling-origin results are separate from single-window validation and the final holdout.

## Data source and target

The dashboard uses compiled, static project data bundled in [`src/data/project-data.json`](src/data/project-data.json). The series is the U.S. Bureau of Labor Statistics Used Cars and Trucks CPI, distributed through FRED as series `CUSR0000SETA02` ([FRED series page](https://fred.stlouisfed.org/series/CUSR0000SETA02)).

The forecast target is the **Used Cars and Trucks CPI index in index points**. It represents an index, not actual car prices in U.S. dollars. The frontend displays the bundled project snapshot; it does not automatically fetch live FRED data or retrain models.

## Technology stack

- React
- Vite
- Recharts
- CSS

## Run locally

Requirements: Node.js and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
```

The generated site is written to `dist/`.
