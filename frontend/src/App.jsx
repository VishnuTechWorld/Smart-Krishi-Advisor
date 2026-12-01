
import { useEffect, useState } from "react";

import {
  Sprout,
  LayoutDashboard,
  Scan,
  Wheat,
  Lightbulb,
  History,
  CloudSun,
  Bell,
  Upload,
  ArrowUpRight,
  Leaf,
  Droplets,
  Sun,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  ClipboardCheck,
  ThermometerSun,
  Activity,
  RefreshCw
} from "lucide-react";

const API = (
  import.meta.env.VITE_API_URL ||
  "https://smart-krishi-advisor.onrender.com"
).replace(/\/$/, "");

const cropCards = [
  {
    name: "Wheat",
    season: "Rabi",
    water: "Moderate",
    soil: "Loamy soil",
    icon: "🌾"
  },
  {
    name: "Rice",
    season: "Kharif",
    water: "High",
    soil: "Clayey soil",
    icon: "🌱"
  },
  {
    name: "Soybean",
    season: "Kharif",
    water: "Moderate",
    soil: "Well-drained",
    icon: "🫘"
  },
  {
    name: "Tomato",
    season: "Season-dependent",
    water: "Regular",
    soil: "Fertile loam",
    icon: "🍅"
  }
];

const farmTasks = [
  "Check soil moisture",
  "Inspect plant leaves",
  "Check irrigation system",
  "Review crop growth",
  "Check for pests and insects"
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

  const [completedTasks, setCompletedTasks] = useState([]);

  const [scanCount, setScanCount] = useState(0);
  const [recentScans, setRecentScans] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // API connection and image preview cleanup
  useEffect(() => {
    let active = true;

    fetch(`${API}/api/health`)
      .then(response => {
        if (active) {
          setApiStatus(response.ok ? "Connected" : "Offline");
        }
      })
      .catch(() => {
        if (active) setApiStatus("Offline");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // Load recent detection history
  const loadHistory = async () => {
    setHistoryLoading(true);

    try {
      const response = await fetch(`${API}/api/history`);

      if (!response.ok) {
        throw new Error("History unavailable");
      }

      const data = await response.json();

      const rows = Array.isArray(data)
        ? data
        : data.history || data.records || [];

      setScanCount(rows.length);
      setRecentScans(rows.slice(0, 3));
    } catch (err) {
      console.error("History error:", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const chooseFile = f => {
    if (!f) return;

    if (!f.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }

    if (f.size > 8 * 1024 * 1024) {
      setError("Image must be smaller than 8 MB.");
      return;
    }

    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError("");
  };

  // AI disease detection
  const detect = async () => {
    if (!file) {
      setError("Please select a plant image first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const body = new FormData();
      body.append("image", file);

      const response = await fetch(`${API}/api/detect`, {
        method: "POST",
        body
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Prediction failed");
      }

      setResult(data);

      // Refresh history after prediction
      loadHistory();

    } catch (e) {
      setError(
        `${e.message}. Check that the API and AI service are running.`
      );
    } finally {
      setLoading(false);
    }
  };

  // Farming recommendations
  const getTips = async () => {
    setError("");
    setTips([]);

    try {
      const response = await fetch(`${API}/api/recommendations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ crop, soil, season })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load recommendations");
      }

      setTips(data.recommendations || []);

    } catch (e) {
      setError(e.message || "Could not load recommendations.");
    }
  };

  const nav = [
    ["Dashboard", LayoutDashboard],
    ["Disease Detection", Scan],
    ["Crop Library", Wheat],
    ["Recommendations", Lightbulb],
    ["History", History]
  ];

  const taskProgress = Math.round(
    (completedTasks.length / farmTasks.length) * 100
  );

  return (
    <div className="app-shell">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-mark">
            <Sprout size={23}/>
          </div>

          <div>
            <b>Smart Krishi</b>
            <span>ADVISOR</span>
          </div>
        </div>

        <div className="farm-label">
          FARMER WORKSPACE
        </div>

        <nav>
          {nav.map(([name, Icon]) => (
            <button
              key={name}
              className={
                page === name
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => {
                setPage(name);
                setError("");
              }}
            >
              <Icon size={18}/>
              <span>{name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <div className="help-card">
            <div className="help-icon">
              <Leaf size={18}/>
            </div>

            <b>Grow smarter, every day.</b>

            <p>
              Helpful crop insights in one simple place.
            </p>
          </div>

          <div className="profile">
            <div className="avatar">VS</div>

            <div>
              <b>Farmer account</b>
              <span>Local demo</span>
            </div>

            <span className="dots">•••</span>
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main">

        <header className="topbar">

          <div className="mobile-brand">
            <Sprout size={21}/>
            Smart Krishi
          </div>

          <div className="crumb">
            Workspace <span>/</span> {page}
          </div>

          <div className="top-actions">

            <div
              className={
                apiStatus === "Connected"
                  ? "status online"
                  : "status"
              }
            >
              <i/>
              API {apiStatus}
            </div>

            <button
              className="icon-btn"
              aria-label="Refresh history"
              onClick={loadHistory}
              title="Refresh data"
            >
              <RefreshCw size={17}/>
            </button>

            <button
              className="icon-btn"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={18}/>
            </button>

            <div className="avatar small">VS</div>

          </div>
        </header>

        <div className="content">

          {/* ================= DASHBOARD ================= */}

          {page === "Dashboard" && <>

            <section className="hero">

              <div className="hero-copy">

                <div className="eyebrow">
                  <span/>
                  YOUR FARMING COMPANION
                </div>

                <h1>
                  Make every season
                  <br/>
                  <em>more productive.</em>
                </h1>

                <p>
                  Understand plant health, explore crop
                  information and get practical farming
                  guidance — all in one place.
                </p>

                <button
                  className="primary-btn"
                  onClick={() => setPage("Disease Detection")}
                >
                  Check plant health
                  <ArrowUpRight size={17}/>
                </button>

              </div>

              <div className="hero-art">

                <div className="sun-disc"/>
                <div className="field field-back"/>
                <div className="field field-front"/>

                <div className="plant plant-one">🌿</div>
                <div className="plant plant-two">🌱</div>

                <div className="hero-note">

                  <span className="note-icon">
                    <Sprout size={17}/>
                  </span>

                  <div>
                    <b>Healthier crops start here</b>
                    <small>Simple tools for better decisions</small>
                  </div>

                </div>
              </div>
            </section>

            {/* OVERVIEW */}
            <div className="section-heading">

              <div>
                <span className="eyebrow-text">
                  YOUR OVERVIEW
                </span>

                <h2>Farm dashboard</h2>
              </div>

              <span className="date-pill">
                <CloudSun size={15}/>
                Smart farming workspace
              </span>

            </div>

            <div className="stat-grid">

              <Stat
                icon={<Scan/>}
                label="AI plant scans"
                value={scanCount}
                note="Recorded detection history"
                tone="green"
              />

              <Stat
                icon={<Wheat/>}
                label="Crop library"
                value="04 crops"
                note="Explore crop information"
                tone="gold"
              />

              <Stat
                icon={<Lightbulb/>}
                label="Farm guidance"
                value="Available"
                note="Based on your selection"
                tone="blue"
              />

            </div>

            {/* FEATURE GRID */}
            <div className="dashboard-grid">

              {/* WEATHER */}
              <section className="panel feature-card">

                <div className="feature-heading">

                  <div className="feature-icon">
                    <CloudSun/>
                  </div>

                  <span className="feature-tag">
                    WEATHER
                  </span>

                </div>

                <h3>Weather updates</h3>

                <p className="feature-description">
                  Check local weather before planning
                  irrigation and field activities.
                </p>

                <div className="weather-placeholder">

                  <CloudSun size={35}/>

                  <div>
                    <b>Live weather not connected</b>

                    <small>
                      Connect a weather API to view
                      current conditions.
                    </small>
                  </div>

                </div>

                <span className="feature-note">
                  Live weather data is not currently available.
                </span>

              </section>

              {/* DAILY TASKS */}
              <section className="panel feature-card">

                <div className="feature-heading">

                  <div className="feature-icon">
                    <ClipboardCheck/>
                  </div>

                  <span className="feature-tag">
                    DAILY PLANNER
                  </span>

                </div>

                <h3>Today's farm tasks</h3>

                <p className="feature-description">
                  Keep track of your daily farming activities.
                </p>

                <div className="task-progress">

                  <span>
                    {completedTasks.length} of {farmTasks.length} completed
                  </span>

                  <b>{taskProgress}%</b>

                </div>

                <div className="task-progress-bar">
                  <i style={{ width: `${taskProgress}%` }}/>
                </div>

                <div className="farm-task-list">

                  {farmTasks.map((task, index) => (

                    <label className="farm-task" key={index}>

                      <input
                        type="checkbox"
                        checked={completedTasks.includes(index)}
                        onChange={e => {
                          setCompletedTasks(old =>
                            e.target.checked
                              ? [...old, index]
                              : old.filter(item => item !== index)
                          );
                        }}
                      />

                      <span>{task}</span>

                    </label>

                  ))}

                </div>

              </section>

              {/* CROP CALENDAR */}
              <section className="panel feature-card">

                <div className="feature-heading">

                  <div className="feature-icon">
                    <CalendarDays/>
                  </div>

                  <span className="feature-tag">
                    CROP PLANNER
                  </span>

                </div>

                <h3>Smart crop calendar</h3>

                <p className="feature-description">
                  Explore India's three major agricultural seasons.
                </p>

                <div className="season-list">

                  <SeasonItem
                    icon="🌧️"
                    name="Kharif season"
                    time="Generally June – October"
                    number="01"
                  />

                  <SeasonItem
                    icon="❄️"
                    name="Rabi season"
                    time="Generally October – March"
                    number="02"
                  />

                  <SeasonItem
                    icon="☀️"
                    name="Zaid season"
                    time="Generally March – June"
                    number="03"
                  />

                </div>

                <button
                  className="text-btn"
                  onClick={() => setPage("Crop Library")}
                >
                  Explore crops
                  <ArrowUpRight size={15}/>
                </button>

              </section>

              {/* AI HEALTH */}
              <section className="panel feature-card">

                <div className="feature-heading">

                  <div className="feature-icon">
                    <ShieldCheck/>
                  </div>

                  <span className="feature-tag">
                    AI MONITORING
                  </span>

                </div>

                <h3>Plant health centre</h3>

                <p className="feature-description">
                  Check plant images using your trained AI model.
                </p>

                <div className="health-summary">

                  <div>
                    <b>{scanCount}</b>
                    <small>Total saved scans</small>
                  </div>

                  <div className="health-icon">
                    <Sprout size={30}/>
                  </div>

                </div>

                <button
                  className="primary-btn full"
                  onClick={() => setPage("Disease Detection")}
                >
                  Start AI detection
                  <ArrowUpRight size={16}/>
                </button>

              </section>

            </div>

            {/* RECENT SCANS */}
            <div className="section-heading crop-heading">

              <div>
                <span className="eyebrow-text">
                  AI ACTIVITY
                </span>

                <h2>Recent plant scans</h2>
              </div>

              <button
                className="text-btn"
                onClick={() => setPage("History")}
              >
                View history
                <ArrowUpRight size={15}/>
              </button>

            </div>

            <section className="panel recent-scans">

              {historyLoading ? (

                <div className="recent-empty">
                  Loading detection history...
                </div>

              ) : recentScans.length > 0 ? (

                recentScans.map((item, index) => (

                  <div
                    className="recent-scan-row"
                    key={item._id || index}
                  >

                    <div className="recent-scan-icon">
                      <Leaf/>
                    </div>

                    <div className="recent-scan-info">
                      <b>{item.disease || "Plant analysis"}</b>

                      <small>
                        {item.filename || item.crop || "Plant image"}
                      </small>
                    </div>

                    <strong>
                      {Number(item.confidence || 0).toFixed(2)}%
                    </strong>

                  </div>

                ))

              ) : (

                <div className="recent-empty">

                  <Scan size={27}/>

                  <b>No saved plant scans yet</b>

                  <p>
                    Complete an AI detection to see your
                    recent activity here.
                  </p>

                  <button
                    className="text-btn"
                    onClick={() => setPage("Disease Detection")}
                  >
                    Scan a plant
                    <ArrowUpRight size={15}/>
                  </button>

                </div>

              )}

            </section>

            {/* QUICK ACTIONS */}
            <div className="section-heading crop-heading">

              <div>
                <span className="eyebrow-text">
                  QUICK ACCESS
                </span>

                <h2>What would you like to do?</h2>
              </div>

            </div>

            <div className="quick-action-grid">

              <QuickAction
                icon={<Scan/>}
                title="Detect disease"
                description="Analyze a plant leaf"
                onClick={() => setPage("Disease Detection")}
              />

              <QuickAction
                icon={<Lightbulb/>}
                title="Get farm advice"
                description="Explore recommendations"
                onClick={() => setPage("Recommendations")}
              />

              <QuickAction
                icon={<Wheat/>}
                title="Explore crops"
                description="View crop information"
                onClick={() => setPage("Crop Library")}
              />

            </div>

            <div className="bottom-banner">

              <div className="banner-icon">
                <ShieldCheck/>
              </div>

              <div>
                <b>Grow with informed decisions</b>

                <p>
                  AI predictions are screening results,
                  not confirmed diagnoses. Consult an
                  agriculture expert before treatment.
                </p>
              </div>

            </div>

          </>}

          {/* ================= DISEASE DETECTION ================= */}

          {page === "Disease Detection" && <>

            <PageTitle
              eyebrow="PLANT HEALTH"
              title="Disease detection"
              desc="Upload a clear photo of a plant leaf to test the image-analysis workflow."
            />

            <div className="work-grid">

              <section className="panel upload-panel">

                <div className="panel-title">

                  <div>
                    <h3>Upload plant image</h3>
                    <p>JPG, PNG or WEBP · Maximum 8 MB</p>
                  </div>

                  <span className="step">01</span>

                </div>

                <label className="dropzone">

                  {preview ? (

                    <img src={preview} alt="Selected plant"/>

                  ) : (

                    <div className="upload-placeholder">

                      <div className="upload-icon">
                        <Upload/>
                      </div>

                      <b>Drop your leaf image here</b>

                      <span>or click to browse files</span>

                    </div>

                  )}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => chooseFile(e.target.files?.[0])}
                  />

                </label>

                <button
                  className="primary-btn full"
                  onClick={detect}
                  disabled={loading || !file}
                >
                  {loading ? "Analyzing image…" : "Analyze plant image"}
                  <ArrowUpRight size={17}/>
                </button>

                {error && (
                  <div className="error">
                    <AlertCircle size={16}/>
                    {error}
                  </div>
                )}

              </section>

              {/* RESULT PANEL */}
              <section className="panel result-panel">

                <div className="panel-title">

                  <div>
                    <h3>Prediction result</h3>
                    <p>AI plant health analysis</p>
                  </div>

                  <span className="step">02</span>

                </div>

                {result ? (

                  <div className="result-content">

                    {Number(result.confidence) < 30 ? (

                      <div className="confidence-warning">

                        <AlertCircle size={19}/>

                        <div>
                          <b>Prediction uncertain</b>

                          <p>
                            Low confidence. Try uploading a
                            clearer image in good lighting.
                          </p>
                        </div>

                      </div>

                    ) : (

                      <div className="result-badge">
                        <CheckCircle2 size={16}/>
                        {result.mode === "model"
                          ? "AI MODEL RESULT"
                          : "DEMO RESULT"}
                      </div>

                    )}

                    <div className="main-prediction">

                      <span className="eyebrow-text">
                        TOP PREDICTED RESULT
                      </span>

                      <h2>{result.disease}</h2>

                      <p>
                        Crop: <b>{result.crop}</b>
                      </p>

                      <div className="confidence">
                        <span>Confidence score</span>
                        <b>
                          {Number(result.confidence).toFixed(2)}%
                        </b>
                      </div>

                      <div className="progress">
                        <i
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, Number(result.confidence) || 0)
                            )}%`
                          }}
                        />
                      </div>

                    </div>

                    <div className="top-predictions">

                      <h4>
                        <Activity size={17}/>
                        Top 3 possible predictions
                      </h4>

                      {Array.isArray(result.top_predictions) &&
                      result.top_predictions.length > 0 ? (

                        result.top_predictions.slice(0, 3).map(
                          (item, index) => (

                            <div
                              className="prediction-item"
                              key={index}
                            >

                              <div className="prediction-info">

                                <div className="prediction-name">

                                  <span className="prediction-rank">
                                    {index + 1}
                                  </span>

                                  <div>
                                    <b>{item.disease}</b>
                                    <small>{item.crop}</small>
                                  </div>

                                </div>

                                <strong>
                                  {Number(item.confidence).toFixed(2)}%
                                </strong>

                              </div>

                              <div className="prediction-progress">
                                <i
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.max(
                                        0,
                                        Number(item.confidence) || 0
                                      )
                                    )}%`
                                  }}
                                />
                              </div>

                            </div>

                          )
                        )

                      ) : (

                        <p className="no-predictions">
                          Top predictions are not available.
                          Check the backend response.
                        </p>

                      )}

                    </div>

                    <div className="recommendation-box">

                      <h4>
                        <Lightbulb size={17}/>
                        Suggested next steps
                      </h4>

                      <ul>
                        {(result.recommendations || []).map(
                          (item, index) => (
                            <li key={index}>{item}</li>
                          )
                        )}
                      </ul>

                    </div>

                  </div>

                ) : (

                  <div className="empty-result">

                    <div className="empty-leaf">
                      <Scan size={28}/>
                    </div>

                    <b>Waiting for your image</b>

                    <p>
                      Your prediction, confidence scores and
                      next-step guidance will appear here.
                    </p>

                  </div>

                )}

              </section>

            </div>

          </>}

          {/* ================= CROP LIBRARY ================= */}

          {page === "Crop Library" && <>

            <PageTitle
              eyebrow="CROP KNOWLEDGE"
              title="Crop library"
              desc="Quick reference information for selected common crops."
            />

            <div className="crop-grid library-grid">

              {cropCards.map(c => (
                <CropCard key={c.name} crop={c}/>
              ))}

            </div>

            <div className="bottom-banner">

              <div className="banner-icon">
                <AlertCircle/>
              </div>

              <div>
                <b>Regional conditions matter</b>

                <p>
                  Season, soil and water needs vary by location
                  and variety. Confirm local practices with
                  agricultural experts.
                </p>
              </div>

            </div>

          </>}

          {/* ================= RECOMMENDATIONS ================= */}

          {page === "Recommendations" && <>

            <PageTitle
              eyebrow="FIELD GUIDANCE"
              title="Farming recommendations"
              desc="Choose your crop conditions to get general educational tips."
            />

            <section className="panel form-panel">

              <div className="form-grid">

                <label>
                  Crop

                  <select
                    value={crop}
                    onChange={e => setCrop(e.target.value)}
                  >
                    {cropCards.map(c => (
                      <option key={c.name}>{c.name}</option>
                    ))}
                  </select>

                </label>

                <label>
                  Soil type

                  <select
                    value={soil}
                    onChange={e => setSoil(e.target.value)}
                  >
                    <option>Loamy</option>
                    <option>Clayey</option>
                    <option>Sandy</option>
                    <option>Black soil</option>
                  </select>

                </label>

                <label>
                  Season

                  <select
                    value={season}
                    onChange={e => setSeason(e.target.value)}
                  >
                    <option>Kharif</option>
                    <option>Rabi</option>
                    <option>Zaid</option>
                  </select>

                </label>

              </div>

              <button
                className="primary-btn"
                onClick={getTips}
              >
                Get recommendations
                <ArrowUpRight size={17}/>
              </button>

              {tips.length > 0 && (

                <div className="tips-list">

                  {tips.map((tip, index) => (
                    <div className="tip" key={index}>
                      <CheckCircle2 size={18}/>
                      <span>{tip}</span>
                    </div>
                  ))}

                </div>

              )}

              {error && (
                <div className="error">{error}</div>
              )}

            </section>

          </>}

          {/* ================= HISTORY ================= */}

          {page === "History" && <>

            <PageTitle
              eyebrow="RECENT ACTIVITY"
              title="Detection history"
              desc="Recent predictions saved when the backend database is connected."
            />

            <HistoryList api={API}/>

          </>}

        </div>

        <footer>
          © 2026 Smart Krishi Advisor
          <span>Built for learning and farmer awareness</span>
        </footer>

      </main>

    </div>
  );
}


// ================= REUSABLE COMPONENTS =================

function Stat({ icon, label, value, note, tone }) {
  return (
    <div className="stat-card">

      <div className={`stat-icon ${tone}`}>
        {icon}
      </div>

      <span>{label}</span>
      <b>{value}</b>
      <small>{note}</small>

    </div>
  );
}


function SeasonItem({ icon, name, time, number }) {
  return (
    <div className="season-item">

      <span className="season-emoji">{icon}</span>

      <div>
        <b>{name}</b>
        <small>{time}</small>
      </div>

      <span>{number}</span>

    </div>
  );
}


function QuickAction({ icon, title, description, onClick }) {
  return (
    <button className="quick-action" onClick={onClick}>

      {icon}

      <span>
        <b>{title}</b>
        <small>{description}</small>
      </span>

      <ArrowUpRight size={17}/>

    </button>
  );
}


function CropCard({ crop }) {
  return (
    <div className="crop-card">

      <div className="crop-emoji">{crop.icon}</div>

      <div className="crop-name">{crop.name}</div>

      <span className="season-tag">{crop.season}</span>

      <div className="crop-meta">

        <span>
          <Sun size={14}/>
          {crop.water} water
        </span>

        <span>
          <Droplets size={14}/>
          {crop.soil}
        </span>

      </div>

    </div>
  );
}


function PageTitle({ eyebrow, title, desc }) {
  return (
    <div className="page-title">

      <span className="eyebrow-text">{eyebrow}</span>

      <h1>{title}</h1>

      <p>{desc}</p>

    </div>
  );
}


function HistoryList({ api }) {

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    let active = true;

    fetch(`${api}/api/history`)
      .then(response => {
        if (!response.ok) throw new Error("History unavailable");
        return response.json();
      })
      .then(data => {

        if (!active) return;

        const records = Array.isArray(data)
          ? data
          : data.history || data.records || [];

        setRows(records);

      })
      .catch(() => {
        if (active) setRows([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };

  }, [api]);

  return (

    <section className="panel history-panel">

      {loading ? (

        <div className="empty-result">
          Loading history...
        </div>

      ) : rows.length ? (

        rows.map((r, i) => (

          <div className="history-row" key={r._id || i}>

            <div className="history-icon">
              <Scan/>
            </div>

            <div>
              <b>{r.disease}</b>

              <small>
                {r.filename || r.crop || "Plant image"}
                {" · "}
                {r.createdAt
                  ? new Date(r.createdAt).toLocaleString()
                  : "Date unavailable"}
              </small>
            </div>

            <strong>
              {Number(r.confidence || 0).toFixed(2)}%
            </strong>

          </div>

        ))

      ) : (

        <div className="empty-result">

          <History size={28}/>

          <b>No saved detections yet</b>

          <p>
            History appears when predictions are saved
            by the backend.
          </p>

        </div>

      )}

    </section>

  );
}
