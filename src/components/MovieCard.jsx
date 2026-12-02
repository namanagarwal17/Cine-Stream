import { useEffect, useRef, useState } from 'react';
import { getMovieDetails, getPosterUrl } from '../services/omdb';
import './MovieCard.css';

export function MovieCard({ movie, isFavorite, onToggleFavorite }) {
  const [imgError, setImgError] = useState(false);
  const [rating, setRating] = useState(movie.imdbRating || null);
  const [loadingRating, setLoadingRating] = useState(false);
  const requestedRef = useRef(false);

  useEffect(() => {
    setRating(movie.imdbRating || null);
    requestedRef.current = Boolean(movie.imdbRating);
  }, [movie.imdbID, movie.imdbRating]);

  const posterUrl = getPosterUrl(movie.Poster);
  const showPoster = Boolean(posterUrl) && !imgError;

  const releaseYear = movie.Year || 'TBA';

  const loadRatingOnDemand = () => {
    if (rating || requestedRef.current || loadingRating || !movie.imdbID) {
      return;
    }
    requestedRef.current = true;
    setLoadingRating(true);

    getMovieDetails(movie.imdbID)
      .then((details) => {
        if (details?.imdbRating) {
          setRating(details.imdbRating);
        }
      })
      .catch(() => {
        // Keep card usable even if on-demand rating lookup fails
      })
      .finally(() => {
        setLoadingRating(false);
      });
  };

  const displayRating = rating || (loadingRating ? '...' : 'IMDb');
  const movieWithRating = rating ? { ...movie, imdbRating: rating } : movie;

  return (
    <article className="movie-card" onMouseEnter={loadRatingOnDemand}>
      <div className="movie-poster-wrap">
        {showPoster ? (
          <img
            src={posterUrl}
            alt={`${movie.Title} poster`}
            className="movie-poster"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="movie-poster-fallback" aria-label="Poster unavailable">
            <svg
              viewBox="0 0 24 24"
              width="36"
              height="36"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
              <line x1="7" y1="2" x2="7" y2="22" />
              <line x1="17" y1="2" x2="17" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <line x1="2" y1="7" x2="7" y2="7" />
              <line x1="2" y1="17" x2="7" y2="17" />
              <line x1="17" y1="17" x2="22" y2="17" />
              <line x1="17" y1="7" x2="22" y2="7" />
            </svg>
            <span className="fallback-label">No Poster</span>
          </div>
        )}

        <div className="movie-poster-gradient" aria-hidden="true" />

        <button
          type="button"
          className="movie-rating-pill"
          onClick={loadRatingOnDemand}
          title={rating ? `IMDb Rating: ${rating}` : 'Click to load IMDb rating'}
          aria-label={
            rating ? `IMDb Rating ${rating}` : `Load IMDb rating for ${movie.Title}`
          }
        >
          <span className="rating-star" aria-hidden="true">
            &#9733;
          </span>
          <span>{displayRating}</span>
        </button>

        <button
          type="button"
          className={`favorite-btn ${isFavorite ? 'is-favorite' : ''}`}
          onClick={() => onToggleFavorite(movieWithRating)}
          aria-label={
            isFavorite
              ? `Remove ${movie.Title} from favorites`
              : `Add ${movie.Title} to favorites`
          }
          aria-pressed={isFavorite}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill={isFavorite ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      </div>

      <div className="movie-info">
        <h2 className="movie-title" title={movie.Title}>
          {movie.Title}
        </h2>
        <div className="movie-meta">
          <span>{releaseYear}</span>
          <span className="meta-dot" aria-hidden="true">
            &bull;
          </span>
          <span>{rating ? `IMDb ${rating}` : 'Movie'}</span>
        </div>
      </div>
    </article>
  );
}
