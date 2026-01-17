const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();

app.use(cors());

const API_KEY = 'fc4ac993cab54d18898ef752346238b0';

app.get('/api/news', async (req, res) => {
    try {
        const { q, language, sources, from } = req.query;
        
 
        let url = `https://newsapi.org/v2/everything?apiKey=${API_KEY}&pageSize=20&sortBy=publishedAt`;

 
        if (sources && sources !== "") {
            url += `&sources=${sources}`;
        } else {
            url += `&q=${q || 'latest'}`;
            if (language) url += `&language=${language}`;
        }

        if (from && from !== "") {
      
            url += `&from=${from}&to=${from}`;
        }

        const response = await axios.get(url, { timeout: 10000 });
        res.json(response.data);
    } catch (error) {
        console.error("News API Error:", error.message);
        res.status(500).json({ error: "Failed to fetch news" });
    }
});

app.listen(5000, () => console.log("Backend Server Running on Port 5000"));