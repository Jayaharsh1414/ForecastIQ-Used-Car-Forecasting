# ForecastIQ — Used-Car CPI Forecasting

ForecastIQ is a complete forecasting research project and companion React dashboard. It brings together the source and prepared data, executed research notebooks, model diagnostics, validation and backtesting exports, final holdout results, visualizations, and an interactive dashboard.

The project forecasts the **U.S. Used Cars and Trucks Consumer Price Index (CPI)**, series `CUSR0000SETA02`, in index points. It does **not** forecast individual vehicle prices or transaction prices in dollars. Research outputs are static snapshots; the dashboard does not fetch live data or retrain models.

## Dataset and sources

The selected working dataset is [`01_Data/Canonical_Dataset/used_car_cpi_1953_2026_6predictors.csv`](01_Data/Canonical_Dataset/used_car_cpi_1953_2026_6predictors.csv), with validated and source-export alternatives retained in [`01_Data/`](01_Data/). The target CPI series is published by the U.S. Bureau of Labor Statistics and distributed through FRED. The six selected macroeconomic predictors are:

| Predictor | FRED series |
| --- | --- |
| Industrial production | `INDPRO` |
| Prime rate | `MPRIME` |
| New vehicles CPI | `CUSR0000SETA01` |
| Unemployment rate | `UNRATE` |
| All-items CPI | `CPIAUCSL` |
| Consumer credit | `TOTALSL` |

The canonical series spans January 1953–September 2026: 884 observed target months across 885 calendar months. October 2025 is missing. It remains missing in the dataset and evaluation; it is never imputed. Additional dataset variants, series coverage, missingness, and definitions are retained under `01_Data/Source_Exports/`.

## Exploratory analysis

The executed EDA and diagnostic notebooks examine monthly continuity, duplicates, descriptive statistics, trends, seasonality, distributions, outliers, correlations, and stationarity. They report one missing calendar month (October 2025), no duplicate target dates, and a non-stationary target level that becomes stationary after first differencing under the reported ADF/KPSS tests. Level correlations are interpreted cautiously because shared trends can inflate them; difference correlations indicate co-movement, not causation.

## Modelling methodology

Evaluation is chronological, not randomly shuffled:

- **Training:** January 1953–September 2024 (861 observed months).
- **Single-window validation:** October 2024–September 2025 (12 observed months).
- **Final holdout:** October 2025–September 2026 (12 calendar months, 11 observed target months).

The research explores simple baselines, ARIMA-family models, regression and machine-learning candidates. Rolling-origin robustness uses six expanding-window forecast origins (September 2019 through September 2024), each with a 12-calendar-month horizon. Models are scored only on observed target months. The rolling-origin experiment is a separate robustness evaluation; its results must not be combined with the single-window validation or final holdout.

## Validation and rolling-origin findings

The rolling-origin CSV exports in `03_Results/Backtesting/` are the source of truth for the Backtesting dashboard page:

- SARIMA is the leading rolling-origin candidate, with mean RMSE **11.767** versus **12.233** for Drift—an advantage of approximately **3.8%**.
- SARIMA beats Drift in only **3 of 6 folds**. This is a modest advantage, not a decisive result.
- Seasonal Naive performed well in the single validation window (RMSE **6.859**) but poorly across rolling-origin evaluation (mean RMSE **19.604**).
- The ARIMA aggregate contains an invalid all-zero forecast in the September 2024 fold (forecast minimum and maximum are zero; AIC is 8.0). Its diagnostic is retained and displayed, but ARIMA is excluded from substantive rankings.

These metrics are index-point errors. Six origins provide limited evidence and do not guarantee future accuracy.

## Final holdout evaluation

The selected candidate is **SARIMA(0,1,1)(0,1,1,12)**. Its separate October 2025–September 2026 holdout evaluation uses the **11 observed months** and reports RMSE **4.8306**, MAE **4.4668**, and MAPE **2.4732%**. The mean error (actual minus predicted) is **−4.2216**, indicating average overprediction in this holdout. October 2025 remains missing and unscored.

After this evaluation, the final model is refitted through September 2026 to produce the separate October 2026–September 2027, 12-month forecast. Do not treat this forward forecast, the holdout, single-window validation, and rolling-origin results as one evaluation.

## Limitations

- The CPI is an index, not a dollar estimate for an individual used vehicle.
- The target series has a missing October 2025 observation; no value is imputed.
- The rolling-origin advantage for SARIMA over Drift is modest and inconsistent across folds.
- The final holdout contains 11 observed months and one missing calendar month.
- Historical predictor correlations do not establish causal relationships. The selected final SARIMA specification is univariate and does not require future predictor values.
- Model uncertainty does not cover every possible structural market shock.
- The dashboard is a static export of the project data and supplied results; it does not refresh FRED data, fit models, or recompute metrics.

## Project structure

```text
ForecastIQ/
├── 01_Data/                 # Canonical, validated, and source-export data
├── 02_Notebooks/            # Ordered executed EDA, diagnostics, and modelling workflow
├── 03_Results/              # EDA, diagnostics, baselines, backtests, and final forecast exports
├── 04_Visualizations/       # Supplied research visualizations
├── 05_Reports/              # Research summary reports
├── 06_Dashboard/            # Existing React/Vite dashboard and backtesting explorer
│   ├── public/data/         # Five rolling-origin backtesting CSV inputs
│   ├── src/components/      # Backtesting component and styles
│   ├── src/data/            # Preserved dashboard snapshot JSON
│   ├── src/main.jsx
│   └── src/styles.css
├── Archive/                 # Older experiments, duplicate notebook, and original overlay
├── FILE_INVENTORY.csv
├── README.md
└── README_FIRST.md
```

The notebook outputs are preserved as research evidence. The identical archived diagnostics notebook and original integration overlay are retained in `Archive/` rather than silently discarded.

## Reproduce the research

1. Use Python with Jupyter (JupyterLab or the notebook environment used by the executed files) and the notebook dependencies: pandas, NumPy, Matplotlib, Seaborn, statsmodels, scikit-learn, XGBoost, and openpyxl.
2. Open the executed notebooks under `02_Notebooks/` in numeric workflow order. The notebooks contain setup cells; some use Colab-style upload or data paths.
3. If running locally, point each notebook's `CSV_PATH`/`DATA_PATH` at `01_Data/Canonical_Dataset/used_car_cpi_1953_2026_6predictors.csv` where needed. Keep the monthly index intact and do not fill October 2025.
4. Run the EDA, diagnostics, baseline, model-experiment, robustness, and final-forecast notebooks in order. Rolling-origin and final holdout outputs are separate experiments.
5. To preserve the supplied executed results, rerun notebooks in a separate working copy or direct new exports to a scratch output directory. Checked-in CSVs and notebook outputs are the supplied research record, not outputs regenerated during consolidation.

The final robustness and final forecast notebooks are:

- `02_Notebooks/05_Robustness_Check/06_Phase_2_5_Final_Robustness_Check_EXECUTED.ipynb`
- `02_Notebooks/06_Final_Forecast/07_Final_SARIMA_Holdout_and_Forecast_EXECUTED.ipynb`

## Run the dashboard

The research workflow above and dashboard workflow below are independent. The dashboard reads its existing compiled snapshot from `06_Dashboard/src/data/project-data.json`; the Backtesting page reads the five CSVs in `06_Dashboard/public/data/`. It does not rerun notebook code.

Requirements: Node.js and npm.

```powershell
cd 06_Dashboard
npm ci
npm run dev
```

Open the local URL printed by Vite. To create and verify a production build:

```powershell
npm run build
```

The generated `dist/` output and installed `node_modules/` are ignored by Git.

## Data references

- Target series: [FRED — Used Cars and Trucks CPI (CUSR0000SETA02)](https://fred.stlouisfed.org/series/CUSR0000SETA02)
- The dashboard and notebooks use bundled project data and exports; they do not automatically retrieve updates from FRED.
