# ForecastIQ backtesting integration overlay

This overlay adds the five recovered Phase 2.5 exports and a new Backtesting explorer component.
It does NOT replace the existing frontend files.

## 1. Copy files
Copy `public/data/*.csv` into the project's `public/data/` folder.
Copy `src/components/Backtesting.jsx` and `src/components/backtesting.css` into `src/components/`.

## 2. Add navigation entry in `src/main.jsx`
Add `LineChart as LineChartIcon` to the lucide-react imports (or use another icon already imported).
For simplicity, import the component:
`import Backtesting from './components/Backtesting'`

Add a navigation entry in `NAV`:
`['backtesting','Backtesting',BarChart3]`
Place it after `'models'` and before `'forecast'`.

Add this conditional alongside the other page conditions:
`{page==='backtesting'&&<Backtesting/>}`

## 3. Build and run
`npm run build`
`npm run dev`

The new page reads the CSVs from `/data/` using Vite's public static asset serving.
No new npm dependency is required.

## Data handling notes
- The rolling-origin leaderboard is taken from the recovered final CSV, not recalculated in the browser.
- The ARIMA result is retained in the underlying CSV but excluded from the ranked table due to the documented invalid zero forecast in its final fold.
- Actual and predicted rows are from `final_rolling_backtest_forecasts.csv`.
- The app keeps this experiment separate from the single-window validation and final holdout evaluation.
