const express = require("express");
const cors = require("cors");
const axios = require("axios");
const path = require("path");

// Load backend/.env (built into Node 20.12+); ignore if the file is missing.
try {
  process.loadEnvFile(path.join(__dirname, ".env"));
} catch {
  /* no .env file – fall back to real environment variables */
}

const API_KEY = process.env.NEWS_API_KEY;
const PORT = process.env.PORT || 5000;
const CATEGORIES = ["technology", "business", "sports", "science"];

if (!API_KEY) {
  console.error("Missing NEWS_API_KEY. Create backend/.env with: NEWS_API_KEY=your_key");
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/news", async (req, res) => {
  try {
    const { q, language, sources, from } = req.query;
    const term = typeof q === "string" ? q.trim() : "";
    const isTrending = !term || term.toLowerCase() === "trending";
    const isCategory = CATEGORIES.includes(term.toLowerCase());

    const params = { apiKey: API_KEY, pageSize: 12 };
    let url;

    if (from) {
      // Everything published on one specific day
      url = "https://newsapi.org/v2/everything";
      params.q = isTrending || isCategory ? term || "news" : term;
      params.from = `${from}T00:00:00Z`;
      params.to = `${from}T23:59:59Z`;
      params.sortBy = "publishedAt";
      if (language) params.language = language;
      if (sources) params.sources = sources;
    } else if (!isTrending && !isCategory) {
      // Free-text search
      url = "https://newsapi.org/v2/everything";
      params.q = term;
      params.sortBy = "publishedAt";
      if (language) params.language = language;
      if (sources) params.sources = sources;
    } else {
      // Trending / category headlines. NewsAPI forbids mixing `sources` with `country`/`category`.
      url = "https://newsapi.org/v2/top-headlines";
      if (sources) {
        params.sources = sources;
      } else {
        params.country = "us";
        if (isCategory) params.category = term.toLowerCase();
      }
    }

    const { data } = await axios.get(url, { params, timeout: 15000 });
    res.json(data);
  } catch (error) {
    const upstream = error.response?.data;
    console.error(upstream || error.message);
    res.status(error.response?.status || 500).json({
      error: upstream?.message || "Failed to fetch news",
    });
  }
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
