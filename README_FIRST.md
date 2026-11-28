# Start here

ForecastIQ contains the complete used-car CPI forecasting research project and its React dashboard.

1. Read the project overview, methods, findings, and run instructions in [`README.md`](README.md).
2. Start from the canonical dataset in `01_Data/Canonical_Dataset/`.
3. Review the executed notebooks in `02_Notebooks/` in numeric order. Their outputs are preserved.
4. The rolling-origin exports and final holdout exports are in `03_Results/`; they are distinct evaluation stages.
5. Run the dashboard from `06_Dashboard/` with `npm ci` and `npm run dev`.

**Research integrity:** the target is the U.S. Used Cars and Trucks CPI index, not transaction prices in dollars. October 2025 is missing and must remain missing. SARIMA is a leading rolling-origin candidate with a modest advantage over Drift; see the root README for the full metrics and limitations.
