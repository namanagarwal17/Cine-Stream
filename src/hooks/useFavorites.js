import { useCallback, useEffect, useState } from 'react';
import { deduplicateMovies, normalizeOmdbMovie } from '../services/omdb';

const STORAGE_KEY = 'cinestream_favorites';

function readStoredFavorites() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const normalized = parsed.map(normalizeOmdbMovie).filter(Boolean);
    return deduplicateMovies(normalized);
  } catch {
    return [];
  }
}

/**
 * Manages the user's favourite movies list persisted in LocalStorage.
 */
export function useFavorites() {
  const [favorites, setFavorites] = useState(readStoredFavorites);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota or private-browsing write errors
    }
  }, [favorites]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY) {
        setFavorites(readStoredFavorites());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const isFavorite = useCallback(
    (imdbID) => favorites.some((item) => item.imdbID === imdbID),
    [favorites]
  );

  const toggleFavorite = useCallback((movie) => {
    const normalized = normalizeOmdbMovie(movie);
    if (!normalized) return;

    setFavorites((prev) => {
      const exists = prev.some((item) => item.imdbID === normalized.imdbID);
      if (exists) {
        return prev.filter((item) => item.imdbID !== normalized.imdbID);
      }
      return [normalized, ...prev];
    });
  }, []);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
  }, []);

  return {
    favorites,
    favoritesCount: favorites.length,
    isFavorite,
    toggleFavorite,
    clearFavorites,
  };
}
