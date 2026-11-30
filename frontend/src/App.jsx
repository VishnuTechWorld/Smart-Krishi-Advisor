import { useEffect, useState } from "react";
import { Sprout, LayoutDashboard, Scan, Wheat, Lightbulb, History, CloudSun, Menu, Bell, Search, Upload, ArrowUpRight, Leaf, Droplets, Sun, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";

const API = (import.meta.env.VITE_API_URL || "https://smart-krishi-advisor.onrender.com").replace(/\/$/, "");
const cropCards = [
  { name: "Wheat", season: "Rabi", water: "Moderate", soil: "Loamy soil", icon: "🌾" },
  { name: "Rice", season: "Kharif", water: "High", soil: "Clayey soil", icon: "🌱" },
  { name: "Soybean", season: "Kharif", water: "Moderate", soil: "Well-drained", icon: "🫘" },
  { name: "Tomato", season: "Season-dependent", water: "Regular", soil: "Fertile loam", icon: "🍅" }
];

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [apiStatus, setApiStatus] = useState("Checking");
  const [crop, setCrop] = useState("Tomato");
  const [soil, setSoil] = useState("Loamy");
  const [season, setSeason] = useState("Kharif");
  const [tips, setTips] = useState([]);

  useEffect(() => {
    fetch(`${API}/api/health`).then(r => r.ok ? setApiStatus("Connected") : setApiStatus("Offline")).catch(() => setApiStatus("Offline"));
    return () => { if (preview) URL.revokeObjectURL(preview); };
  }, [preview]);

  const chooseFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setError("Please choose an image file."); return; }
    if (f.size > 8 * 1024 * 1024) { setError("Image must be smaller than 8 MB."); return; }
    setFile(f); setPreview(URL.createObjectURL(f)); setResult(null); setError("");
  };

  const detect = async () => {
    if (!file) { setError("Please select a plant image first."); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const body = new FormData(); body.append("image", file);
      const response = await fetch(`${API}/api/detect`, { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Prediction failed");
      setResult(data);
    } catch (e) { setError(`${e.message}. Check that the API and AI service are running.`); }
    finally { setLoading(false); }
  };

  const getTips = async () => {
    try {
      const r = await fetch(`${API}/api/recommendations`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ crop, soil, season }) });
      const data = await r.json(); setTips(data.recommendations || []);
    } catch { setError("Could not load recommendations. Check the backend."); }
  };

  const nav = [
    ["Dashboard", LayoutDashboard], ["Disease Detection", Scan], ["Crop Library", Wheat],
    ["Recommendations", Lightbulb], ["History", History]
  ];
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Sprout size={23}/></div><div><b>Smart Krishi</b><span>ADVISOR</span></div></div>
      <div className="farm-label">FARMER WORKSPACE</div>
      <nav>{nav.map(([name, Icon]) => <button key={name} className={page === name ? "nav-item active" : "nav-item"} onClick={() => { setPage(name); setError(""); }}><Icon size={18}/><span>{name}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Leaf size={18}/></div><b>Grow smarter, every day.</b><p>Helpful crop insights in one simple place.</p></div><div className="profile"><div className="avatar">VS</div><div><b>Farmer account</b><span>Local demo</span></div><span className="dots">•••</span></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="mobile-brand"><Sprout size={21}/> Smart Krishi</div><div className="crumb">Workspace <span>/</span> {page}</div><div className="top-actions"><div className={`status ${apiStatus === "Connected" ? "online" : ""}`}><i/> API {apiStatus}</div><button className="icon-btn" aria-label="Notifications"><Bell size={18}/></button><div className="avatar small">VS</div></div></header>
      <div className="content">
        {page === "Dashboard" && <>
          <section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> YOUR FARMING COMPANION</div><h1>Make every season<br/><em>more productive.</em></h1><p>Understand plant health, explore crop information and get practical farming guidance — all in one place.</p><button className="primary-btn" onClick={() => setPage("Disease Detection")}>Check plant health <ArrowUpRight size={17}/></button></div><div className="hero-art"><div className="sun-disc"/><div className="field field-back"/><div className="field field-front"/><div className="plant plant-one">🌿</div><div className="plant plant-two">🌱</div><div className="hero-note"><span className="note-icon"><Sprout size={17}/></span><div><b>Healthier crops start here</b><small>Simple tools for better decisions</small></div></div></div></section>
          <div className="section-heading"><div><span className="eyebrow-text">YOUR OVERVIEW</span><h2>Farm dashboard</h2></div><span className="date-pill"><CloudSun size={15}/> Seasonal workspace</span></div>
          <div className="stat-grid"><Stat icon={<Scan/>} label="Plant health" value="Ready to check" note="Upload a leaf image" tone="green"/><Stat icon={<Wheat/>} label="Crop library" value="04 crops" note="Explore crop basics" tone="gold"/><Stat icon={<Lightbulb/>} label="Farm guidance" value="Personalized" note="Based on your selection" tone="blue"/></div>
          <div className="section-heading crop-heading"><div><span className="eyebrow-text">QUICK DISCOVERY</span><h2>Explore crops</h2></div><button className="text-btn" onClick={() => setPage("Crop Library")}>View all <ArrowUpRight size={15}/></button></div>
          <div className="crop-grid">{cropCards.slice(0,3).map(c => <CropCard key={c.name} crop={c}/>)}</div>
          <div className="bottom-banner"><div className="banner-icon"><ShieldCheck/></div><div><b>A helpful reminder</b><p>Use predictions as an initial screening aid. Confirm disease and treatment decisions with a local agriculture expert.</p></div></div>
        </>}
        {page === "Disease Detection" && <><PageTitle eyebrow="PLANT HEALTH" title="Disease detection" desc="Upload a clear photo of a plant leaf to test the image-analysis workflow."/><div className="work-grid"><section className="panel upload-panel"><div className="panel-title"><div><h3>Upload plant image</h3><p>JPG, PNG or WEBP · Maximum 8 MB</p></div><span className="step">01</span></div><label className="dropzone">{preview ? <img src={preview} alt="Selected plant"/> : <div className="upload-placeholder"><div className="upload-icon"><Upload/></div><b>Drop your leaf image here</b><span>or click to browse files</span></div>}<input type="file" accept="image/*" onChange={e => chooseFile(e.target.files?.[0])}/></label><button className="primary-btn full" onClick={detect} disabled={loading || !file}>{loading ? "Analyzing image…" : "Analyze plant image"} <ArrowUpRight size={17}/></button>{error && <div className="error"><AlertCircle size={16}/>{error}</div>}</section><section className="panel result-panel"><div className="panel-title"><div><h3>Prediction result</h3><p>Analysis will appear here</p></div><span className="step">02</span></div>{result ? <div className="result-content"><div className="result-badge"><CheckCircle2 size={16}/> {result.mode === "model" ? "MODEL RESULT" : "DEMO MODE"}</div><h2>{result.disease}</h2><p>Crop: {result.crop}</p><div className="confidence"><span>Confidence</span><b>{result.confidence}%</b></div><div className="progress"><i style={{width:`${Math.min(100, result.confidence)}%`}}/></div><h4>Suggested next steps</h4><ul>{(result.recommendations || []).map((x,i)=><li key={i}>{x}</li>)}</ul>{result.mode !== "model" && <p className="warning">Demo output only. No trained model is installed.</p>}</div> : <div className="empty-result"><div className="empty-leaf"><Scan size={28}/></div><b>Waiting for your image</b><p>Your result and next-step guidance will show here after analysis.</p></div>}</section></div></>}
        {page === "Crop Library" && <><PageTitle eyebrow="CROP KNOWLEDGE" title="Crop library" desc="Quick reference information for selected common crops."/><div className="crop-grid library-grid">{cropCards.map(c=><CropCard key={c.name} crop={c}/>)}</div><div className="bottom-banner"><div className="banner-icon"><AlertCircle/></div><div><b>Regional conditions matter</b><p>Season, soil and water needs vary by location and variety. Confirm local practices with agricultural experts.</p></div></div></>}
        {page === "Recommendations" && <><PageTitle eyebrow="FIELD GUIDANCE" title="Farming recommendations" desc="Choose your crop conditions to get general educational tips."/><section className="panel form-panel"><div className="form-grid"><label>Crop<select value={crop} onChange={e=>setCrop(e.target.value)}>{cropCards.map(c=><option key={c.name}>{c.name}</option>)}</select></label><label>Soil type<select value={soil} onChange={e=>setSoil(e.target.value)}><option>Loamy</option><option>Clayey</option><option>Sandy</option><option>Black soil</option></select></label><label>Season<select value={season} onChange={e=>setSeason(e.target.value)}><option>Kharif</option><option>Rabi</option><option>Zaid</option></select></label></div><button className="primary-btn" onClick={getTips}>Get recommendations <ArrowUpRight size={17}/></button>{tips.length>0 && <div className="tips-list">{tips.map((t,i)=><div className="tip" key={i}><CheckCircle2 size={18}/><span>{t}</span></div>)}</div>}{error && <div className="error">{error}</div>}</section></>}
        {page === "History" && <><PageTitle eyebrow="RECENT ACTIVITY" title="Detection history" desc="Recent predictions saved to MongoDB when a database is connected."/><HistoryList api={API}/></>}
      </div>
      <footer>© 2026 Smart Krishi Advisor <span>Built for learning and farmer awareness</span></footer>
    </main>
  </div>;
}
function Stat({icon,label,value,note,tone}){return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><span>{label}</span><b>{value}</b><small>{note}</small></div>}
function CropCard({crop}){return <div className="crop-card"><div className="crop-emoji">{crop.icon}</div><div className="crop-name">{crop.name}</div><span className="season-tag">{crop.season}</span><div className="crop-meta"><span><Sun size={14}/> {crop.water} water</span><span><Droplets size={14}/> {crop.soil}</span></div></div>}
function PageTitle({eyebrow,title,desc}){return <div className="page-title"><span className="eyebrow-text">{eyebrow}</span><h1>{title}</h1><p>{desc}</p></div>}
function HistoryList({api}){const [rows,setRows]=useState([]);useEffect(()=>{fetch(`${api}/api/history`).then(r=>r.json()).then(setRows).catch(()=>setRows([]));},[api]);return <section className="panel history-panel">{rows.length ? rows.map((r,i)=><div className="history-row" key={r._id||i}><div className="history-icon"><Scan/></div><div><b>{r.disease}</b><small>{r.filename} · {new Date(r.createdAt).toLocaleString()}</small></div><strong>{r.confidence}%</strong></div>) : <div className="empty-result"><History size={28}/><b>No saved detections yet</b><p>History appears when MongoDB is connected and a prediction is completed.</p></div>}</section>}
