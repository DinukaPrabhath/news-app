import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  NavLink,
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import axios from "axios";
import "./index.css";

// Dev: local Express server. Production (Vercel): same-origin /api/news serverless function.
const API_URL =
  process.env.REACT_APP_API_URL ??
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:5000");
const CATEGORIES = ["Trending", "Technology", "Business", "Sports", "Science"];
const DEFAULT_FILTERS = { lang: "en", date: "", source: "" };
const PLACEHOLDER_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='250'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#1e293b'/><stop offset='1' stop-color='#312e81'/></linearGradient></defs><rect width='400' height='250' fill='url(#g)'/><text x='50%' y='52%' fill='#94a3b8' font-family='sans-serif' font-size='16' text-anchor='middle'>No image</text></svg>`
  );

/* ---------- helpers ---------- */
const readSaved = () => {
  try {
    return JSON.parse(localStorage.getItem("savedArticles") || "[]");
  } catch {
    return [];
  }
};

// NewsAPI returns placeholder rows for deleted stories – hide them.
const cleanArticles = (list = []) =>
  list.filter((a) => a && a.url && a.title && a.title !== "[Removed]");

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : "";

const errorMessage = (err, fallback) => err?.response?.data?.error || fallback;

/* ---------- small components ---------- */
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className={`toast-notification ${type}`} role="status">
      {message}
    </div>
  );
};

const Navbar = ({ toggleTheme, theme, savedCount }) => (
  <nav className="navbar">
    <Link to="/" className="logo">
      INSIGHT<span>NOW</span>
    </Link>
    <div className="nav-links">
      <NavLink to="/" end className="nav-btn-link">
        Home
      </NavLink>
      <NavLink to="/saved" className="nav-btn-link">
        Saved{savedCount > 0 && <em className="badge">{savedCount}</em>}
      </NavLink>
      <button className="nav-btn" onClick={toggleTheme} aria-label="Toggle theme">
        {theme === "dark" ? "☀️" : "🌙"}
      </button>
    </div>
  </nav>
);

const NewsCard = ({ article, isSaved, onToggleSave }) => (
  <article className="news-card">
    <div className="img-container">
      <img
        src={article.urlToImage || PLACEHOLDER_IMG}
        alt={article.title}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = PLACEHOLDER_IMG;
        }}
      />
      {article.source?.name && <span className="source-chip">{article.source.name}</span>}
    </div>
    <div className="card-content">
      <p className="news-date">{formatDate(article.publishedAt)}</p>
      <h3>{article.title}</h3>
      <p className="snippet">
        {article.description
          ? article.description.length > 110
            ? `${article.description.slice(0, 110)}…`
            : article.description
          : "No description available."}
      </p>
      <div className="card-footer">
        <a href={article.url} target="_blank" rel="noreferrer" className="read-more">
          Read full →
        </a>
        <button
          className={isSaved ? "remove-btn" : "save-btn"}
          onClick={() => onToggleSave(article)}
        >
          {isSaved ? "Remove" : "Save"}
        </button>
      </div>
    </div>
  </article>
);

const Skeletons = ({ count }) =>
  Array.from({ length: count }).map((_, i) => <div key={i} className="news-card skeleton" />);

const EmptyState = ({ title, hint, children }) => (
  <div className="empty-state">
    <div className="empty-icon">📰</div>
    <h3>{title}</h3>
    {hint && <p>{hint}</p>}
    {children}
  </div>
);

const NewsGrid = ({ loading, error, articles, skeletons = 6, savedUrls, onToggleSave, empty }) => {
  if (loading)
    return (
      <div className="news-grid">
        <Skeletons count={skeletons} />
      </div>
    );
  if (error) return <EmptyState title="Something went wrong" hint={error} />;
  if (!articles.length) return empty;
  return (
    <div className="news-grid">
      {articles.map((art) => (
        <NewsCard
          key={art.url}
          article={art}
          isSaved={savedUrls.has(art.url)}
          onToggleSave={onToggleSave}
        />
      ))}
    </div>
  );
};

/* ---------- pages ---------- */
function Home({ notify, savedUrls, onToggleSave }) {
  const [query, setQuery] = useState("");
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCat, setActiveCat] = useState("Trending");
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    axios
      .get(`${API_URL}/api/news`, { params: { q: activeCat }, signal: controller.signal })
      .then((res) => setArticles(cleanArticles(res.data.articles)))
      .catch((err) => {
        if (axios.isCancel(err)) return;
        const msg = errorMessage(err, "Could not reach the news server.");
        setArticles([]);
        setError(msg);
        notify(msg, "error");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [activeCat, notify]);

  const onSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="main-wrapper">
      <section className="hero">
        <video autoPlay loop muted playsInline className="bg-video">
          <source src="/5.mp4" type="video/mp4" />
        </video>
        <div className="overlay" />
        <div className="glass-box">
          <p className="eyebrow">Stay informed. Stay ahead.</p>
          <h1>
            INSIGHT<span>NOW</span>
          </h1>
          <form className="search-form" onSubmit={onSearch}>
            <input
              className="search-input"
              placeholder="Search global topics…"
              aria-label="Search news"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="search-btn" type="submit">
              Search
            </button>
          </form>
          <div className="category-bar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`cat-glass ${activeCat === cat ? "active" : ""}`}
                onClick={() => setActiveCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="news-container">
        <h2 className="section-title">
          {activeCat === "Trending" ? "Top headlines" : `${activeCat} headlines`}
        </h2>
        <NewsGrid
          loading={loading}
          error={error}
          articles={articles}
          skeletons={6}
          savedUrls={savedUrls}
          onToggleSave={onToggleSave}
          empty={<EmptyState title="No headlines right now" hint="Try another category." />}
        />
      </section>
    </div>
  );
}

function SearchResults({ notify, savedUrls, onToggleSave }) {
  const [params] = useSearchParams();
  const q = params.get("q") || "";
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const setFilter = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    axios
      .get(`${API_URL}/api/news`, {
        params: { q, language: filters.lang, from: filters.date, sources: filters.source },
        signal: controller.signal,
      })
      .then((res) => setResults(cleanArticles(res.data.articles)))
      .catch((err) => {
        if (axios.isCancel(err)) return;
        const msg = errorMessage(err, "Search failed.");
        setResults([]);
        setError(msg);
        notify(msg, "error");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [q, filters, notify]);

  return (
    <div className="news-container search-view">
      <div className="results-header-glass">
        <h2>
          Results for: <span>{q || (filters.date ? `Date: ${filters.date}` : "News")}</span>
        </h2>
        <div className="search-filters-bar">
          <select className="filter-dropdown" value={filters.source} onChange={setFilter("source")} aria-label="Source">
            <option value="">All Sources</option>
            <option value="bbc-news">BBC News</option>
            <option value="techcrunch">TechCrunch</option>
            <option value="cnn">CNN</option>
          </select>
          <select className="filter-dropdown" value={filters.lang} onChange={setFilter("lang")} aria-label="Language">
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
          </select>
          <input
            type="date"
            className="filter-date-input"
            aria-label="Date"
            value={filters.date}
            max={new Date().toISOString().split("T")[0]}
            onChange={setFilter("date")}
          />
          <button className="reset-btn" onClick={() => setFilters(DEFAULT_FILTERS)}>
            Reset
          </button>
        </div>
      </div>
      <NewsGrid
        loading={loading}
        error={error}
        articles={results}
        skeletons={6}
        savedUrls={savedUrls}
        onToggleSave={onToggleSave}
        empty={
          <EmptyState
            title="No news found"
            hint="Try different keywords or filters. (The free API only covers the last 30 days.)"
          />
        }
      />
    </div>
  );
}

function Saved({ saved, savedUrls, onToggleSave }) {
  return (
    <div className="news-container search-view">
      <h2 className="section-title">Saved articles</h2>
      <NewsGrid
        loading={false}
        error=""
        articles={saved}
        savedUrls={savedUrls}
        onToggleSave={onToggleSave}
        empty={
          <EmptyState title="Nothing saved yet" hint="Tap “Save” on any story to keep it here.">
            <Link to="/" className="search-btn empty-cta">
              Browse headlines
            </Link>
          </EmptyState>
        }
      />
    </div>
  );
}

/* ---------- app shell ---------- */
export default function App() {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  const [toast, setToast] = useState(null);
  const [saved, setSaved] = useState(readSaved);

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("savedArticles", JSON.stringify(saved));
  }, [saved]);

  const notify = useCallback((message, type) => setToast({ message, type }), []);
  const closeToast = useCallback(() => setToast(null), []);
  const savedUrls = useMemo(() => new Set(saved.map((a) => a.url)), [saved]);

  const toggleSave = useCallback(
    (article) => {
      if (savedUrls.has(article.url)) {
        setSaved((list) => list.filter((a) => a.url !== article.url));
        notify("Article removed", "info");
      } else {
        setSaved((list) => [...list, article]);
        notify("Article saved!", "success");
      }
    },
    [savedUrls, notify]
  );

  return (
    <Router>
      <Navbar
        theme={theme}
        savedCount={saved.length}
        toggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
      />
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
      <Routes>
        <Route path="/" element={<Home notify={notify} savedUrls={savedUrls} onToggleSave={toggleSave} />} />
        <Route path="/search" element={<SearchResults notify={notify} savedUrls={savedUrls} onToggleSave={toggleSave} />} />
        <Route path="/saved" element={<Saved saved={saved} savedUrls={savedUrls} onToggleSave={toggleSave} />} />
      </Routes>
    </Router>
  );
}
