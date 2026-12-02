# Cine-Stream 🎬

Cine-Stream is a movie discovery web application built with React. It allows users to explore movies, search for their favourite titles, and save movies to a personal favourites list.

## Features

- Browse curated movie collections.
- Search movies with debounced search.
- Infinite scrolling for loading more results.
- View movie posters, release years, and IMDb ratings.
- Add or remove movies from favourites.
- Favourites saved using LocalStorage.
- Separate Home and Favourites pages.
- Lazy-loaded movie posters.
- Responsive dark-themed interface.

## Tech Stack

- React
- Vite
- JavaScript
- CSS
- React Router
- OMDb API
- LocalStorage
- Intersection Observer API

## API Integration

Cine-Stream uses the OMDb API to fetch movie information.

The application uses a curated movie search for discovery because OMDb does not provide a dedicated popular movies endpoint.

## Project Structure

```text
Sprint-8/
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   ├── services/
│   └── ...
├── .env.example
├── .gitignore
├── README.md
└── Prompts.md
```

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_OMDB_API_KEY=your_api_key
VITE_OMDB_BASE_URL=https://www.omdbapi.com
```

## Author

**Naman Agarwal**

Built as part of the Prodesk Internship – Sprint 8.