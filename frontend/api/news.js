// Vercel serverless version of backend/server.js  ->  GET /api/news
const axios = require("axios");

const CATEGORIES = ["technology", "business", "sports", "science"];

module.exports = async (req, res) => {
  const API_KEY = process.env.NEWS_API_KEY;
  if (!API_KEY) return res.status(500).json({ error: "NEWS_API_KEY is not configured" });

  try {
    const { q, language, sources, from } = req.query;
    const term = typeof q === "string" ? q.trim() : "";
    const isTrending = !term || term.toLowerCase() === "trending";
    const isCategory = CATEGORIES.includes(term.toLowerCase());

    const params = { apiKey: API_KEY, pageSize: 12 };
    let url;

    if (from) {
      url = "https://newsapi.org/v2/everything";
      params.q = isTrending || isCategory ? term || "news" : term;
      params.from = `${from}T00:00:00Z`;
      params.to = `${from}T23:59:59Z`;
      params.sortBy = "publishedAt";
      if (language) params.language = language;
      if (sources) params.sources = sources;
    } else if (!isTrending && !isCategory) {
      url = "https://newsapi.org/v2/everything";
      params.q = term;
      params.sortBy = "publishedAt";
      if (language) params.language = language;
      if (sources) params.sources = sources;
    } else {
      url = "https://newsapi.org/v2/top-headlines";
      if (sources) {
        params.sources = sources;
      } else {
        params.country = "us";
        if (isCategory) params.category = term.toLowerCase();
      }
    }

    const { data } = await axios.get(url, { params, timeout: 15000 });
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    res.status(200).json(data);
  } catch (error) {
    const upstream = error.response?.data;
    res.status(error.response?.status || 500).json({
      error: upstream?.message || "Failed to fetch news",
    });
  }
};
