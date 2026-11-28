import React, { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, LineChart,
  ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import {
  Activity, ArrowDownRight, ArrowUpRight, BarChart3, BookOpen, BrainCircuit, CalendarDays,
  CarFront, ChevronDown, CircleHelp, Database, Download, ExternalLink, FileChartLine,
  Gauge, Info, Layers3, Menu, Search, ShieldCheck, SlidersHorizontal, TrendingUp
} from 'lucide-react'
import Backtesting from './components/Backtesting'
import DATA from './data/project-data.json'
import './styles.css'

const fmt = (n, d=2) => n == null || Number.isNaN(Number(n)) ? '—' : Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const month = s => new Date(`${s}-01T00:00:00`).toLocaleDateString('en-US',{month:'short',year:'numeric'})
const short = s => s.slice(0,4)
const NAV = [
  ['overview','Overview',Gauge],['history','Historical & EDA',Activity],['models','Model Lab',BrainCircuit],
  ['backtesting','Backtesting',BarChart3],['forecast','Forecast',TrendingUp],['data','Data Explorer',Database],['method','Methodology',BookOpen]
]
function App(){
 const [page,setPage]=useState('overview'),[range,setRange]=useState('all'),[indicator,setIndicator]=useState('newVehiclesCPI'),[mobile,setMobile]=useState(false)
 const latest=DATA.history.filter(x=>x.cpi!=null).at(-1), previous=DATA.history.filter(x=>x.cpi!=null).at(-2)
 const delta=latest.cpi-previous.cpi, pct=delta/previous.cpi*100
 const hist=useMemo(()=>{const n=range==='10y'?120:range==='25y'?300:range==='5y'?60:DATA.history.length;return DATA.history.slice(-n)},[range])
 const download=(name,rows)=>{const blob=new Blob([JSON.stringify(rows,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href)}
 const go=p=>{setPage(p);setMobile(false);window.scrollTo({top:0,behavior:'smooth'})}
 return <div className="shell">
  <aside className={`sidebar ${mobile?'open':''}`}>
   <div className="brand"><div className="brand-mark"><CarFront size={20}/></div><div><b>FORECAST<span>IQ</span></b><small>MACRO INTELLIGENCE</small></div></div>
   <div className="workspace"><span className="live-dot"/> PROJECT WORKSPACE <span className="workspace-tag">V1.0</span></div>
   <div className="nav-label">ANALYTICS</div>
   <nav>{NAV.map(([id,label,Icon])=><button key={id} onClick={()=>go(id)} className={page===id?'active':''}><Icon size={17}/><span>{label}</span>{id==='forecast'&&<i>12M</i>}</button>)}</nav>
   <div className="side-bottom"><div className="source-mini"><div className="source-icon"><Database size={16}/></div><div><b>FRED · BLS SERIES</b><small>CUSR0000SETA02</small></div></div><div className="sidebar-foot">Research dashboard<br/>Static notebook export · Nov 2026</div></div>
  </aside>
  <main className="main">
   <header className="topbar"><button className="mobile-menu icon-btn" onClick={()=>setMobile(!mobile)}><Menu size={19}/></button><div className="crumb">Research <span>/</span> <b>{NAV.find(n=>n[0]===page)?.[1]}</b></div><div className="top-actions"><span className="dataset-status"><i/> DATASET VERIFIED</span><button className="icon-btn" title="Download project data" onClick={()=>download('forecastiq-project-data.json',DATA)}><Download size={17}/></button><div className="avatar">F</div></div></header>
   <div className="content">
    {page==='overview'&&<Overview go={go} latest={latest} delta={delta} pct={pct} hist={hist} range={range} setRange={setRange}/>}
    {page==='history'&&<History hist={hist} range={range} setRange={setRange}/>}
    {page==='models'&&<Models/>}
    {page==='backtesting'&&<Backtesting/>}
    {page==='forecast'&&<Forecast/>}
    {page==='data'&&<DataExplorer indicator={indicator} setIndicator={setIndicator}/>}
    {page==='method'&&<Methodology/>}
    <footer><span>FORECASTIQ <b>·</b> ACADEMIC FORECASTING PROJECT</span><span>Source: U.S. BLS series distributed through FRED <a href={DATA.meta.sourceUrl} target="_blank" rel="noreferrer"><ExternalLink size={11}/></a></span></footer>
   </div>
  </main>
 </div>
}
function PageHead({eyebrow,title,desc,action}){return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>}
function Metric({label,value,sub,icon:Icon,trend}){return <div className="metric card"><div className="metric-top"><span>{label}</span><div className="metric-icon"><Icon size={17}/></div></div><div className="metric-value">{value}</div><div className="metric-sub">{trend&&<span className={trend>0?'up':'down'}>{trend>0?<ArrowUpRight size={13}/>:<ArrowDownRight size={13}/>} {fmt(Math.abs(trend),2)}%</span>}{sub}</div></div>}
function Panel({title,sub,children,extra,className=''}){return <section className={`panel card ${className}`}><div className="panel-head"><div><h3>{title}</h3>{sub&&<p>{sub}</p>}</div>{extra}</div>{children}</section>}
function Range({value,onChange}){return <div className="range">{[['5y','5Y'],['10y','10Y'],['25y','25Y'],['all','MAX']].map(([v,l])=><button className={value===v?'selected':''} onClick={()=>onChange(v)} key={v}>{l}</button>)}</div>}
function ChartTip({active,payload,label}){if(!active||!payload?.length)return null;return <div className="tooltip"><b>{label}</b>{payload.map((p,i)=><div key={i}><i style={{background:p.color||p.stroke}}/>{p.name}: <strong>{fmt(p.value,3)}</strong></div>)}</div>}
function Overview({go,latest,delta,pct,hist,range,setRange}){
 const recent=DATA.history.filter(x=>x.cpi!=null).slice(-12)
 return <>
  <PageHead eyebrow="MARKET PULSE / UNITED STATES" title="Used-Car CPI Intelligence" desc="A 73-year view of the U.S. Used Cars and Trucks Consumer Price Index, with a validated time-series forecasting workflow." action={<div className="date-pill"><CalendarDays size={14}/> JAN 1953 — SEP 2026</div>}/>
  <div className="notice"><Info size={16}/><span><b>Interpretation:</b> This project forecasts a consumer price index in index points — not individual used-car listing prices or transaction prices in USD.</span></div>
  <div className="metrics-grid">
   <Metric label="LATEST CPI READING" value={fmt(latest.cpi,3)} sub="September 2026 · index points" icon={Gauge}/>
   <Metric label="MONTHLY MOVEMENT" value={`${delta>0?'+':''}${fmt(delta,3)}`} sub="August → September 2026" icon={Activity} trend={pct}/>
   <Metric label="OBSERVED RECORDS" value="884" sub="Monthly observations · 1953–2026" icon={Database}/>
   <Metric label="FORECAST HORIZON" value="12 months" sub="October 2026 — September 2027" icon={CalendarDays}/>
  </div>
  <div className="grid-main">
   <Panel title="Long-run index trajectory" sub="Observed monthly CPI · index points" extra={<Range value={range} onChange={setRange}/>}>
    <div className="chart-wrap large"><ResponsiveContainer width="100%" height="100%"><AreaChart data={hist} margin={{top:8,right:12,left:0,bottom:0}}><defs><linearGradient id="cpiFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#55d6be" stopOpacity={.24}/><stop offset="100%" stopColor="#55d6be" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 5" stroke="#243044"/><XAxis dataKey="date" tickFormatter={short} minTickGap={45}/><YAxis domain={['auto','auto']} width={44}/><Tooltip content={<ChartTip/>}/><Area type="monotone" dataKey="cpi" name="Used Cars CPI" stroke="#55d6be" strokeWidth={2} fill="url(#cpiFill)" connectNulls={false} dot={false}/></AreaChart></ResponsiveContainer></div>
    <div className="chart-foot"><span><i className="legend-dot teal"/> Used Cars & Trucks CPI</span><span>Latest observed: <b>{fmt(latest.cpi,3)}</b></span></div>
   </Panel>
   <Panel title="Project at a glance" sub="The complete analytical workflow">
    <div className="workflow">
     {[[Database,'01','Dataset assembly','884 observations · 6 predictors'],[Activity,'02','EDA & diagnostics','Stationarity · correlations · missingness'],[BrainCircuit,'03','Model evaluation','12 candidates · 6 rolling origins'],[TrendingUp,'04','Final forecast','SARIMA · 12-month projection']].map(([I,n,t,s])=><div className="workflow-row" key={n}><div className="wf-icon"><I size={16}/></div><div className="wf-copy"><b>{t}</b><small>{s}</small></div><span>{n}</span></div>)}
    </div><button className="text-link" onClick={()=>go('method')}>Explore methodology <span>→</span></button>
   </Panel>
  </div>
  <div className="grid-two">
   <Panel title="Model selection snapshot" sub="Six rolling-origin backtests · 72 scored forecasts per model">
    <div className="winner-row"><div className="winner-icon"><ShieldCheck size={22}/></div><div><small>TOP RANKED BY MEAN RMSE</small><b>SARIMA</b><span>(0,1,1)(0,1,1,12)</span></div><strong>11.767</strong></div>
    <div className="compare-line"><span>Drift benchmark</span><b>12.233 RMSE</b></div><div className="bar-track"><i style={{width:'96.2%'}}/></div>
    <p className="micro-note">SARIMA's mean RMSE advantage over Drift is modest (~3.8%). It beat Drift in 3 of 6 folds, so this is a leading candidate, not a decisive win.</p>
    <button className="text-link" onClick={()=>go('models')}>View full model leaderboard →</button>
   </Panel>
   <Panel title="Final holdout result" sub="October 2025 — September 2026 · 11 observed months">
    <div className="holdout-kpis"><div><small>RMSE</small><b>4.8306</b></div><div><small>MAE</small><b>4.4668</b></div><div><small>MAPE</small><b>2.473%</b></div></div>
    <div className="mini-callout"><Info size={14}/> October 2025 is absent from the source dataset and was not imputed or scored.</div>
    <button className="text-link" onClick={()=>go('forecast')}>Inspect actual vs forecast →</button>
   </Panel>
  </div>
 </>
}
function History({hist,range,setRange}){
 const latest=DATA.history.filter(x=>x.cpi!=null).at(-1)
 return <>
  <PageHead eyebrow="01 / EXPLORATORY DATA ANALYSIS" title="Historical data & diagnostics" desc="Inspect the compiled monthly series, its macroeconomic context, stationarity and major movements."/>
  <div className="metrics-grid compact"><Metric label="DATE COVERAGE" value="73.8 years" sub="January 1953 — September 2026" icon={CalendarDays}/><Metric label="OBSERVED MONTHS" value="884 / 885" sub="One missing calendar month" icon={Database}/><Metric label="LATEST READING" value={fmt(latest.cpi,3)} sub="September 2026" icon={Gauge}/><Metric label="MISSING MONTH" value="Oct 2025" sub="Preserved as missing; not interpolated" icon={Info}/></div>
  <Panel title="Historical CPI series" sub="Monthly observations. The missing October 2025 value is preserved as a gap." extra={<Range value={range} onChange={setRange}/>}>
   <div className="chart-wrap xlarge"><ResponsiveContainer width="100%" height="100%"><LineChart data={hist}><CartesianGrid strokeDasharray="3 5" stroke="#243044"/><XAxis dataKey="date" tickFormatter={short} minTickGap={45}/><YAxis width={48}/><Tooltip content={<ChartTip/>}/><Line dataKey="cpi" name="CPI" stroke="#55d6be" strokeWidth={2} dot={false} connectNulls={false}/></LineChart></ResponsiveContainer></div>
  </Panel>
  <div className="grid-two">
   <Panel title="Stationarity tests" sub="ADF and KPSS results from the diagnostics notebook">
    <div className="diagnostic-table"><div className="diag-head"><span>Test</span><span>Level</span><span>First difference</span></div><div><b>ADF p-value</b><span>0.8631</span><strong className="good">6.48e−12</strong></div><div><b>KPSS p-value</b><span>0.0100</span><strong className="good">0.1000</strong></div></div>
    <p className="micro-note">Together, these results support non-stationarity in levels and stationarity after first differencing.</p>
   </Panel>
   <Panel title="Largest monthly movements" sub="Absolute changes identified in EDA">
    <div className="moves">{DATA.diagnostics.largeMoves.map(m=><div key={m.date}><span>{month(m.date)}</span><div className="move-track"><i style={{width:`${Math.abs(m.change)/16*100}%`,background:m.change>0?'#55d6be':'#f08d83'}}/></div><b className={m.change>0?'positive':'negative'}>{m.change>0?'+':''}{fmt(m.change,3)}</b></div>)}</div>
   </Panel>
  </div>
  <Panel title="EDA findings" sub="What the compiled dataset and diagnostics show">
   <div className="finding-grid"><div><span className="finding-num">01</span><b>Long-run trend dominates levels</b><p>The CPI level is strongly correlated with other price and activity series. Shared trends can inflate level correlations.</p></div><div><span className="finding-num">02</span><b>First differences are more informative</b><p>Month-to-month correlations are materially smaller than level correlations and should be interpreted as co-movement, not causation.</p></div><div><span className="finding-num">03</span><b>Volatility around 2020–2022</b><p>The largest positive monthly changes cluster around the pandemic-era market disruption.</p></div></div>
  </Panel>
 </>
}
function Models(){
 const [sort,setSort]=useState('meanRMSE'),[showFailed,setShowFailed]=useState(false)
 const rows=[...DATA.rollingLeaderboard].filter(r=>showFailed||r.model!=='ARIMA').sort((a,b)=>a[sort]-b[sort])
 const max=Math.max(...rows.map(r=>r.meanRMSE))
 return <>
  <PageHead eyebrow="02 / MODEL EVALUATION" title="Model Lab" desc="Compare 12 forecasting approaches using six rolling-origin backtests, then review the untouched final holdout evaluation."/>
  <div className="notice amber"><Info size={16}/><span><b>Interpretation note:</b> The rolling-origin experiment is a robustness check, not a guarantee of future accuracy. The ARIMA aggregate includes a failed zero-forecast fold and is excluded from the substantive ranking.</span></div>
  <Panel title="Rolling-origin leaderboard" sub="Six origins · 12-month horizon · 72 observed forecasts per model" extra={<select className="dark-select" value={sort} onChange={e=>setSort(e.target.value)}><option value="meanRMSE">Sort: Mean RMSE</option><option value="meanMAE">Sort: Mean MAE</option><option value="meanMAPE">Sort: Mean MAPE</option></select>}>
   <div className="table-scroll"><table><thead><tr><th>MODEL</th><th>FOLDS</th><th>MEAN RMSE</th><th>MEAN MAE</th><th>MEDIAN RMSE</th><th>MEAN MAPE</th><th>RMSE PROFILE</th></tr></thead><tbody>{rows.map((r,i)=><tr key={r.model}><td><span className={i===0?'rank rank-one':'rank'}>{i+1}</span><b>{r.model}</b>{i===0&&<em>LEADER</em>}</td><td>{r.folds}</td><td className="numeric">{fmt(r.meanRMSE,3)}</td><td className="numeric">{fmt(r.meanMAE,3)}</td><td className="numeric">{fmt(r.medianRMSE,3)}</td><td className="numeric">{fmt(r.meanMAPE,3)}%</td><td><div className="table-bar"><i style={{width:`${r.meanRMSE/max*100}%`}}/></div></td></tr>)}</tbody></table></div>
   <label className="check-row"><input type="checkbox" checked={showFailed} onChange={e=>setShowFailed(e.target.checked)}/> Include ARIMA failed aggregate for transparency</label>
  </Panel>
  <Panel title="Fold-by-fold RMSE" sub="SARIMA versus simple benchmarks across the six forecast origins">
   <div className="chart-wrap medium"><ResponsiveContainer width="100%" height="100%"><LineChart data={DATA.foldRMSE}><CartesianGrid strokeDasharray="3 5" stroke="#243044"/><XAxis dataKey="origin"/><YAxis/><Tooltip content={<ChartTip/>}/><Line dataKey="SARIMA" stroke="#55d6be" strokeWidth={2.5} dot={{r:4}}/><Line dataKey="Drift" stroke="#8b9cf7" strokeWidth={2} dot={{r:3}}/><Line dataKey="Naive" stroke="#e6b86b" strokeWidth={2} dot={{r:3}}/></LineChart></ResponsiveContainer></div>
   <div className="legend"><span><i style={{background:'#55d6be'}}/> SARIMA</span><span><i style={{background:'#8b9cf7'}}/> Drift</span><span><i style={{background:'#e6b86b'}}/> Naive</span></div>
  </Panel>
  <div className="grid-two">
   <Panel title="Single-window baseline validation" sub="Oct 2024 — Sep 2025 · 12 observed months">
    <div className="table-scroll"><table><thead><tr><th>MODEL</th><th>MAE</th><th>RMSE</th><th>MAPE</th></tr></thead><tbody>{DATA.baselineValidation.map(r=><tr key={r.model}><td><b>{r.model}</b></td><td>{fmt(r.MAE,3)}</td><td>{fmt(r.RMSE,3)}</td><td>{fmt(r.MAPE,3)}%</td></tr>)}</tbody></table></div>
    <p className="micro-note">Seasonal Naive was the strongest baseline on this particular validation window. This is distinct from the rolling-origin experiment.</p>
   </Panel>
   <Panel title="What we learned" sub="Model selection conclusions">
    <ul className="insight-list">{DATA.modelNotes.map((n,i)=><li key={i}>{n}</li>)}</ul>
   </Panel>
  </div>
 </>
}
function Forecast(){
 const [showBand,setShowBand]=useState(true)
 const data=DATA.futureForecast
 const chartData=data.map(row=>({...row,interval95:row.upper95-row.lower95}))
 const yMin=Math.min(...data.map(row=>row.lower95))-2
 const yMax=Math.max(...data.map(row=>row.upper95))+2
 const hold=DATA.holdout
 return <>
  <PageHead eyebrow="03 / OUT-OF-SAMPLE PROJECTION" title="Forecast explorer" desc="Final SARIMA holdout evaluation and the forward 12-month projection, with uncertainty intervals." action={<div className="model-chip"><span/> CHAMPION CANDIDATE · SARIMA</div>}/>
  <div className="metrics-grid compact"><Metric label="HOLDOUT RMSE" value="4.8306" sub="Index points · n = 11" icon={Gauge}/><Metric label="HOLDOUT MAE" value="4.4668" sub="Index points" icon={Activity}/><Metric label="HOLDOUT MAPE" value="2.4732%" sub="Observed months only" icon={BarChart3}/><Metric label="FORECAST PERIOD" value="12 months" sub="Oct 2026 — Sep 2027" icon={CalendarDays}/></div>
  <Panel title="Final holdout: actual vs forecast" sub="Model fitted through September 2025 · one missing month is retained as a gap">
   <div className="chart-wrap large"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={hold}><CartesianGrid strokeDasharray="3 5" stroke="#243044"/><XAxis dataKey="date" tickFormatter={s=>month(s.slice(0,7))} minTickGap={25}/><YAxis domain={['dataMin - 2','dataMax + 2']} width={48}/><Tooltip content={<ChartTip/>}/><Line dataKey="actual" name="Actual CPI" stroke="#f0f3f8" strokeWidth={2.5} dot={{r:3}} connectNulls={false}/><Line dataKey="forecast" name="SARIMA forecast" stroke="#55d6be" strokeWidth={2.5} strokeDasharray="5 4" dot={{r:3}}/></ComposedChart></ResponsiveContainer></div>
   <div className="legend"><span><i style={{background:'#f0f3f8'}}/> Actual</span><span><i style={{background:'#55d6be'}}/> SARIMA forecast</span></div>
  </Panel>
  <Panel title="12-month forward projection" sub="Refitted through September 2026 · 95% model confidence interval" extra={<label className="toggle"><input type="checkbox" checked={showBand} onChange={e=>setShowBand(e.target.checked)}/> Show 95% interval</label>}>
   <div className="chart-wrap large"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={chartData}><CartesianGrid strokeDasharray="3 5" stroke="#243044"/><XAxis dataKey="date" tickFormatter={s=>month(s.slice(0,7))} minTickGap={28}/><YAxis domain={[yMin,yMax]} width={48}/><Tooltip content={<ChartTip/>}/>{showBand&&<><Area dataKey="lower95" stackId="confidence" stroke="none" fill="none" legendType="none"/><Area dataKey="interval95" stackId="confidence" name="95% interval width" stroke="none" fill="#55d6be" fillOpacity={.10} type="monotone" legendType="none"/><Line dataKey="lower95" name="Lower 95%" stroke="#55d6be" strokeOpacity={.35} strokeDasharray="4 4" dot={false}/><Line dataKey="upper95" name="Upper 95%" stroke="#55d6be" strokeOpacity={.35} strokeDasharray="4 4" dot={false}/></>}<Line dataKey="forecast" name="Forecast CPI" stroke="#55d6be" strokeWidth={2.5} dot={{r:3}}/></ComposedChart></ResponsiveContainer></div>
   <div className="table-scroll"><table><thead><tr><th>MONTH</th><th>FORECAST</th><th>LOWER 95%</th><th>UPPER 95%</th></tr></thead><tbody>{data.map(r=><tr key={r.date}><td>{month(r.date.slice(0,7))}</td><td className="numeric">{fmt(r.forecast,3)}</td><td className="numeric">{fmt(r.lower95,3)}</td><td className="numeric">{fmt(r.upper95,3)}</td></tr>)}</tbody></table></div>
  </Panel>
  <div className="notice amber"><Info size={16}/><span>The final holdout mean error (actual − forecast) is −4.2216, indicating average overprediction. The model did not anticipate the decline in early 2026. Confidence intervals widen with horizon and do not account for every possible structural market shock.</span></div>
 </>
}
function DataExplorer({indicator,setIndicator}){
 const opts=[['industrialProduction','Industrial production'],['primeRate','Prime rate'],['newVehiclesCPI','New vehicles CPI'],['unemployment','Unemployment rate'],['allItemsCPI','All-items CPI'],['consumerCredit','Consumer credit']]
 const labels=Object.fromEntries(opts)
 const corr=DATA.levelCorrelations.map(x=>({...x,label:x.predictor}))
 const diff=DATA.differenceCorrelations.map(x=>({...x,label:x.predictor}))
 const selected=DATA.history.filter(x=>x[indicator]!=null)
 const last=selected.at(-1)
 return <>
  <PageHead eyebrow="04 / ECONOMIC INDICATORS" title="Data explorer" desc="Explore the six compiled macroeconomic predictors alongside the used-car CPI target."/>
  <div className="notice"><Info size={16}/><span>Predictors are displayed descriptively. The final champion SARIMA is univariate and does not consume future predictor values.</span></div>
  <div className="grid-two">
   <Panel title="Correlation with target" sub="Level correlations · can be inflated by common long-run trends">
    <div className="corr-list">{corr.sort((a,b)=>Math.abs(b.value)-Math.abs(a.value)).map(r=><div key={r.predictor}><span>{r.predictor}</span><div className="corr-track"><i style={{width:`${Math.abs(r.value)*100}%`,background:r.value>=0?'#55d6be':'#f08d83'}}/></div><b>{r.value.toFixed(3)}</b></div>)}</div>
   </Panel>
   <Panel title="Correlation in monthly changes" sub="First-difference correlations · co-movement, not causality">
    <div className="corr-list">{diff.sort((a,b)=>Math.abs(b.value)-Math.abs(a.value)).map(r=><div key={r.predictor}><span>{r.predictor}</span><div className="corr-track center"><i style={{left:`${50+r.value*50}%`,width:`${Math.abs(r.value)*50}%`,background:r.value>=0?'#55d6be':'#f08d83',transform:r.value<0?'translateX(-100%)':'none'}}/></div><b className={r.value>=0?'positive':'negative'}>{r.value.toFixed(3)}</b></div>)}</div>
   </Panel>
  </div>
  <Panel title="Predictor time series" sub="Select an indicator to inspect its historical monthly trajectory" extra={<select className="dark-select" value={indicator} onChange={e=>setIndicator(e.target.value)}>{opts.map(([v,l])=><option value={v} key={v}>{l}</option>)}</select>}>
   <div className="selected-stat"><div><small>SELECTED INDICATOR</small><b>{labels[indicator]}</b></div><div><small>LATEST AVAILABLE</small><b>{fmt(last?.[indicator],indicator==='consumerCredit'?0:3)}</b></div><div><small>AS OF</small><b>{month(last.date.slice(0,7))}</b></div></div>
   <div className="chart-wrap large"><ResponsiveContainer width="100%" height="100%"><LineChart data={selected}><CartesianGrid strokeDasharray="3 5" stroke="#243044"/><XAxis dataKey="date" tickFormatter={short} minTickGap={45}/><YAxis width={58}/><Tooltip content={<ChartTip/>}/><Line dataKey={indicator} name={labels[indicator]} stroke="#8b9cf7" strokeWidth={2} dot={false}/></LineChart></ResponsiveContainer></div>
  </Panel>
  <Panel title="Predictor dictionary" sub="Six macroeconomic series included in the compiled dataset">
   <div className="dict-grid">{opts.map(([k,l])=><div key={k}><span className="dict-icon"><Layers3 size={16}/></span><b>{l}</b><small>{k==='consumerCredit'?'Consumer credit outstanding':k==='industrialProduction'?'Industrial production index':k==='primeRate'?'Bank prime loan rate':k==='newVehiclesCPI'?'New vehicles consumer price index':k==='unemployment'?'Unemployment rate':'All-items consumer price index'}</small></div>)}</div>
   <p className="micro-note">{DATA.correlationCaveat}</p>
  </Panel>
 </>
}
function Methodology(){
 return <>
  <PageHead eyebrow="05 / PROJECT DOCUMENTATION" title="Methodology & provenance" desc="The data definitions, evaluation design, model specification and limitations behind this dashboard."/>
  <div className="grid-two">
   <Panel title="Dataset specification" sub="Canonical compiled dataset">
    <div className="spec-list">{[['Geography','United States'],['Target','Used Cars and Trucks CPI'],['FRED series ID',DATA.meta.seriesId],['Frequency','Monthly'],['Coverage','Jan 1953 — Sep 2026'],['Observed rows','884'],['Calendar months','885'],['Missing month','October 2025'],['Predictors','6 macroeconomic series'],['Target unit','Index points']].map(([a,b])=><div key={a}><span>{a}</span><b>{b}</b></div>)}</div>
    <a className="external-link" href={DATA.meta.sourceUrl} target="_blank" rel="noreferrer">Open series on FRED <ExternalLink size={13}/></a>
   </Panel>
   <Panel title="Chronological evaluation design" sub="No random shuffling">
    <div className="timeline"><div><i className="t-train"/><div><b>Training</b><small>Jan 1953 — Sep 2024</small><strong>861 observed months</strong></div></div><div><i className="t-val"/><div><b>Validation</b><small>Oct 2024 — Sep 2025</small><strong>12 observed months</strong></div></div><div><i className="t-test"/><div><b>Final test</b><small>Oct 2025 — Sep 2026</small><strong>11 observed / 12 calendar months</strong></div></div></div>
    <p className="micro-note">The final test window was held out until the final evaluation. October 2025 is missing in the source and remains unfilled.</p>
   </Panel>
  </div>
  <Panel title="Selected forecasting model" sub="Champion candidate based on rolling-origin evidence">
   <div className="model-spec"><div className="model-badge"><BrainCircuit size={25}/></div><div><small>SEASONAL ARIMA</small><h2>SARIMA (0,1,1)(0,1,1,12)</h2><p>One non-seasonal difference and one seasonal difference at a 12-month period, with MA(1) and seasonal MA(1) terms.</p></div></div>
   <div className="spec-cards"><div><small>Rolling mean RMSE</small><b>11.767</b></div><div><small>Drift mean RMSE</small><b>12.233</b></div><div><small>Final holdout RMSE</small><b>4.8306</b></div><div><small>Forward horizon</small><b>12 months</b></div></div>
  </Panel>
  <Panel title="Important limitations" sub="What the dashboard does — and does not — claim">
   <ul className="insight-list">{[
    "The target is a CPI index in index points, not actual vehicle listing or transaction prices in dollars.",
    "The historical source contains one missing month (October 2025). It is not interpolated; holdout metrics use 11 observed months.",
    "The six rolling-origin folds include pandemic-era and recent periods, but six folds are still a limited robustness sample.",
    "SARIMA's advantage over Drift is modest, and SARIMA beat Drift in only three of six folds.",
    "Residual diagnostics indicate remaining autocorrelation and non-normality; the model is not a complete explanation of CPI movements.",
    "The dashboard is a static export of notebook outputs. It does not automatically fetch FRED data or retrain models."
   ].map((s,i)=><li key={i}>{s}</li>)}</ul>
  </Panel>
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
