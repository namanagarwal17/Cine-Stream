import { deduplicateMovies } from '../services/omdb';
import { MovieCard } from './MovieCard';
import './MovieGrid.css';

export function MovieGrid({ movies, isFavorite, onToggleFavorite }) {
  const uniqueMovies = deduplicateMovies(movies);

  return (
    <section className="movie-grid" aria-label="Movie results">
      {uniqueMovies.map((movie) => (
        <MovieCard
          key={movie.imdbID}
          movie={movie}
          isFavorite={isFavorite(movie.imdbID)}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </section>
  );
}
