import React, { useEffect, useMemo, useState } from 'react'
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
  Bar, BarChart, Legend
} from 'recharts'
import { Activity, AlertTriangle, BarChart3, Database, Info, TrendingUp } from 'lucide-react'
import './backtesting.css'

const FILES = {
  leaderboard: '/data/final_rolling_backtest_leaderboard.csv',
  folds: '/data/final_rolling_backtest_fold_metrics.csv',
  forecasts: '/data/final_rolling_backtest_forecasts.csv',
  byOrigin: '/data/final_rolling_backtest_rmse_by_origin.csv',
  diagnostics: '/data/final_arima_stability_diagnostics.csv',
}
const parseCSV = (text) => {
  const rows=[]; let row=[], field='', quoted=false
  for(let i=0;i<text.length;i++){
    const c=text[i], n=text[i+1]
    if(c==='"' && quoted && n==='"'){field+='"';i++}
    else if(c==='"'){quoted=!quoted}
    else if(c===',' && !quoted){row.push(field);field=''}
    else if((c==='\n'||c==='\r')&&!quoted){
      if(c==='\r'&&n==='\n')i++
      row.push(field); if(row.some(v=>v!=='')) rows.push(row)
      row=[];field=''
    } else field+=c
  }
  if(field!==''||row.length){row.push(field);rows.push(row)}
  if(!rows.length)return []
  const headers=rows.shift().map(x=>x.trim())
  return rows.map(values=>Object.fromEntries(headers.map((h,i)=>[h,values[i]===''||values[i]===undefined?null:values[i]])))
}
const num=(v)=>v==null?null:Number(v)
const fmt=(v,d=2)=>v==null||!Number.isFinite(Number(v))?'—':Number(v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const colors=['#55d6be','#8b9cf7','#e6b86b','#f08d83','#70a7e8','#c78cf0']
function Tip({active,payload,label}){if(!active||!payload?.length)return null;return <div className="bt-tip"><b>{label}</b>{payload.map((p,i)=><div key={i}><i style={{background:p.color}}/>{p.name}: <strong>{fmt(p.value,3)}</strong></div>)}</div>}

export default function Backtesting(){
 const [data,setData]=useState(null),[error,setError]=useState(''),[model,setModel]=useState('SARIMA'),[origin,setOrigin]=useState('all'),[metric,setMetric]=useState('RMSE')
 useEffect(()=>{
  let alive=true
  Promise.all(Object.entries(FILES).map(async([key,url])=>{
    const res=await fetch(url)
    if(!res.ok)throw new Error(`Could not load ${url} (${res.status})`)
    return [key,parseCSV(await res.text())]
  })).then(entries=>{if(alive)setData(Object.fromEntries(entries))})
    .catch(e=>{if(alive)setError(e.message)})
  return ()=>{alive=false}
 },[])
 const leaderboard=useMemo(()=>data?.leaderboard?.map(r=>({
  ...r,folds:num(r.folds),observations:num(r.observations),mean_MAE:num(r.mean_MAE),
  mean_RMSE:num(r.mean_RMSE),median_RMSE:num(r.median_RMSE),std_RMSE:num(r.std_RMSE),
  mean_MAPE_pct:num(r.mean_MAPE_pct),mean_sMAPE_pct:num(r.mean_sMAPE_pct)
 })).filter(r=>r.model!=='ARIMA').sort((a,b)=>a.mean_RMSE-b.mean_RMSE)||[],[data])
 const models=useMemo(()=>[...new Set(data?.forecasts?.map(r=>r.model)||[])].sort(),[data])
 const origins=useMemo(()=>[...new Set(data?.forecasts?.map(r=>r.origin)||[])].sort(),[data])
 const forecastSeries=useMemo(()=>{
  if(!data)return []
  return data.forecasts.filter(r=>r.model===model&&(origin==='all'||r.origin===origin))
   .map(r=>({date:r.date,actual:num(r.actual),prediction:num(r.prediction),origin:r.origin}))
   .sort((a,b)=>a.date.localeCompare(b.date))
 },[data,model,origin])
 const foldSeries=useMemo(()=>{
  if(!data)return []
  return data.folds.filter(r=>origin==='all'||r.origin===origin).map(r=>({
   origin:r.origin,model:r.model,n:num(r.n),MAE:num(r.MAE),RMSE:num(r.RMSE),
   MAPE_pct:num(r.MAPE_pct),sMAPE_pct:num(r.sMAPE_pct)
  }))
 },[data,origin])
 const modelRows=useMemo(()=>foldSeries.filter(r=>r.model===model),[foldSeries,model])
 const originSeries=useMemo(()=>data?.byOrigin?.map(r=>({
  ...r,SARIMA:num(r.SARIMA),Drift:num(r.Drift),Naive:num(r.Naive),'Seasonal Naive':num(r['Seasonal Naive'])
 }))||[],[data])
 if(error)return <div className="bt-error"><AlertTriangle/> <b>Backtest data could not be loaded:</b> {error}<p>Confirm that the five CSV files are located in `public/data/` and restart Vite.</p></div>
 if(!data)return <div className="bt-loading">Loading backtesting exports…</div>
 return <div className="backtesting-page">
  <div className="bt-heading"><div><div className="bt-eyebrow">MODEL VALIDATION / ROLLING ORIGIN</div><h1>Backtesting explorer</h1><p>Six historical forecast origins, a 12-month horizon, and detailed forecast-level evidence for each model.</p></div><span className="bt-status"><i/> 5 EXPORTS LOADED</span></div>
  <div className="bt-note"><Info size={16}/><span>These are historical rolling-origin robustness results, separate from the single-window validation and final locked holdout. Each model is scored only on observed target months.</span></div>
  <div className="bt-kpis">
   <div><span><Database size={15}/> FORECAST ROWS</span><b>{data.forecasts.length}</b><small>All models × origins × horizons</small></div>
   <div><span><Activity size={15}/> FOLD METRICS</span><b>{data.folds.length}</b><small>Model and origin combinations</small></div>
   <div><span><TrendingUp size={15}/> TOP MODEL</span><b>SARIMA</b><small>Mean RMSE {fmt(leaderboard[0]?.mean_RMSE,3)}</small></div>
   <div><span><BarChart3 size={15}/> FORECAST ORIGINS</span><b>{origins.length}</b><small>Each with up to 12 calendar months</small></div>
  </div>
  <section className="bt-panel">
   <div className="bt-panel-head"><div><h2>Model leaderboard</h2><p>Mean errors averaged across six forecast origins · ARIMA excluded due to a numerical failure in its final fold.</p></div></div>
   <div className="bt-table-wrap"><table className="bt-table"><thead><tr><th>RANK</th><th>MODEL</th><th>FOLDS</th><th>MEAN RMSE</th><th>STD RMSE</th><th>MEAN MAE</th><th>MAPE</th><th>SMAPE</th></tr></thead><tbody>{leaderboard.map((r,i)=><tr key={r.model}><td>{i+1}</td><td><b>{r.model}</b>{i===0&&<em>LEADING CANDIDATE</em>}</td><td>{r.folds}</td><td className="bt-num">{fmt(r.mean_RMSE,3)}</td><td className="bt-num">{fmt(r.std_RMSE,3)}</td><td className="bt-num">{fmt(r.mean_MAE,3)}</td><td className="bt-num">{fmt(r.mean_MAPE_pct,3)}%</td><td className="bt-num">{fmt(r.mean_sMAPE_pct,3)}%</td></tr>)}</tbody></table></div>
   <p className="bt-footnote">SARIMA mean RMSE is approximately 3.8% lower than Drift (11.767 vs 12.233), but SARIMA beat Drift in only three of six folds. Treat it as a modest advantage rather than a decisive win.</p>
  </section>
  <div className="bt-controls">
   <label>MODEL<select value={model} onChange={e=>setModel(e.target.value)}>{models.map(m=><option key={m}>{m}</option>)}</select></label>
   <label>FORECAST ORIGIN<select value={origin} onChange={e=>setOrigin(e.target.value)}><option value="all">All origins</option>{origins.map(o=><option key={o}>{o}</option>)}</select></label>
   <label>ERROR METRIC<select value={metric} onChange={e=>setMetric(e.target.value)}><option>RMSE</option><option>MAE</option><option>MAPE_pct</option><option>sMAPE_pct</option></select></label>
  </div>
  <section className="bt-panel">
   <div className="bt-panel-head"><div><h2>RMSE comparison by forecast origin</h2><p>Recorded origin-level RMSE · substantive benchmark models only; ARIMA is excluded because of its invalid final-fold output.</p></div></div>
   <div className="bt-chart short"><ResponsiveContainer width="100%" height="100%"><LineChart data={originSeries}><CartesianGrid strokeDasharray="3 5" stroke="#243247"/><XAxis dataKey="origin" tick={{fill:'#8998ad',fontSize:10}}/><YAxis tick={{fill:'#8998ad',fontSize:10}}/><Tooltip content={<Tip/>}/><Legend/><Line dataKey="SARIMA" stroke={colors[0]} strokeWidth={2.5} dot={{r:3}}/><Line dataKey="Drift" stroke={colors[1]} strokeWidth={2} dot={{r:3}}/><Line dataKey="Naive" stroke={colors[2]} strokeWidth={2} dot={{r:3}}/><Line dataKey="Seasonal Naive" stroke={colors[3]} strokeWidth={2} dot={{r:3}}/></LineChart></ResponsiveContainer></div>
  </section>
  <section className="bt-panel">
   <div className="bt-panel-head"><div><h2>Actual vs predicted values</h2><p>{model} · {origin==='all'?'all forecast origins':origin} · CPI index points</p></div></div>
   <div className="bt-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={forecastSeries} margin={{top:12,right:20,left:0,bottom:5}}><CartesianGrid strokeDasharray="3 5" stroke="#243247"/><XAxis dataKey="date" tick={{fill:'#8998ad',fontSize:10}} tickFormatter={v=>v.slice(0,7)} minTickGap={35}/><YAxis tick={{fill:'#8998ad',fontSize:10}} width={52}/><Tooltip content={<Tip/>}/><Legend/><Line dataKey="actual" name="Actual" stroke="#e7edf6" strokeWidth={2} dot={false} connectNulls={false}/><Line dataKey="prediction" name="Prediction" stroke="#55d6be" strokeWidth={2} dot={false} connectNulls={false}/></LineChart></ResponsiveContainer></div>
   <div className="bt-table-wrap"><table className="bt-table"><thead><tr><th>ORIGIN</th><th>DATE</th><th>ACTUAL</th><th>PREDICTED</th><th>ERROR</th></tr></thead><tbody>{forecastSeries.slice(0,60).map((r,i)=><tr key={`${r.origin}-${r.date}-${i}`}><td>{r.origin}</td><td>{r.date}</td><td>{fmt(r.actual,3)}</td><td>{fmt(r.prediction,3)}</td><td>{r.actual==null?'—':fmt(r.actual-r.prediction,3)}</td></tr>)}</tbody></table>{forecastSeries.length>60&&<p className="bt-footnote">Showing first 60 rows of {forecastSeries.length}. Use the origin filter to inspect one fold at a time.</p>}</div>
  </section>
  <section className="bt-panel">
   <div className="bt-panel-head"><div><h2>{metric.replace('_pct','').toUpperCase()} by forecast origin</h2><p>Selected model · observed forecast months only</p></div></div>
   <div className="bt-chart short"><ResponsiveContainer width="100%" height="100%"><BarChart data={modelRows}><CartesianGrid strokeDasharray="3 5" stroke="#243247"/><XAxis dataKey="origin" tick={{fill:'#8998ad',fontSize:10}}/><YAxis tick={{fill:'#8998ad',fontSize:10}}/><Tooltip content={<Tip/>}/><Bar dataKey={metric} name={metric} fill="#55d6be" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div>
  </section>
  <section className="bt-panel">
   <div className="bt-panel-head"><div><h2>ARIMA-family stability diagnostics</h2><p>All 18 recorded order/origin diagnostics from the supplied export. Zero-range output is retained as a visible failure, not ranked as valid performance.</p></div></div>
   <div className="bt-table-wrap"><table className="bt-table"><thead><tr><th>ORIGIN</th><th>FAMILY</th><th>ORDER</th><th>SEASONAL ORDER</th><th>AIC</th><th>FORECAST MIN</th><th>FORECAST MAX</th><th>DIAGNOSTIC</th></tr></thead><tbody>{data.diagnostics.map((r,i)=>{const invalid=num(r.forecast_min)===0&&num(r.forecast_max)===0;return <tr key={`${r.origin}-${r.family}-${i}`}><td>{r.origin}</td><td>{r.family}</td><td>{r.order}</td><td>{!r.seasonal_order||r.seasonal_order==='None'?'—':r.seasonal_order}</td><td className="bt-num">{fmt(r.AIC,1)}</td><td className="bt-num">{fmt(r.forecast_min,3)}</td><td className="bt-num">{fmt(r.forecast_max,3)}</td><td>{invalid?<em>INVALID ZERO FORECAST</em>:'—'}</td></tr>})}</tbody></table></div>
  </section>
  <div className="bt-warning"><AlertTriangle size={16}/><span><b>ARIMA diagnostic:</b> The ARIMA aggregate includes an invalid all-zero forecast in the final fold (AIC 8.0). It remains visible in the diagnostic export but is excluded from substantive model rankings. Seasonal Naive was strong in the single validation window but performed poorly across rolling origins.</span></div>
 </div>
}
