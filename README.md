# InsightNow

Glass-style news app: React frontend + Express proxy for NewsAPI.

**Live demo:** https://insightnow-news.vercel.app

## Screenshots

| Home | Search results |
|---|---|
| ![Home](docs/screenshots/home-desktop.png) | ![Search](docs/screenshots/search-desktop.png) |

| Mobile – home | Mobile – search |
|---|---|
| <img src="docs/screenshots/home-mobile.jpg" width="300"> | <img src="docs/screenshots/search-mobile.jpg" width="300"> |

## Run

1. Get a key at https://newsapi.org and create `backend/.env` (see `backend/.env.example`).
2. Backend: `cd backend && npm install && npm start` (port 5000)
3. Frontend: `cd frontend && npm install && npm start` (port 3000)

> `frontend/public/5.mp4` is a 12s 720p clip cropped from the original 4K video (2 MB).
