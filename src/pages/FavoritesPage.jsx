import { Link } from 'react-router-dom';
import { MovieGrid } from '../components/MovieGrid';
import { EmptyState } from '../components/StateViews';

export function FavoritesPage({
  favorites,
  isFavorite,
  onToggleFavorite,
  onClearFavorites,
}) {
  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <span className="page-eyebrow">Your Watchlist</span>
          <h1 className="page-title">Saved Favorites</h1>
          <p className="page-subtitle">
            {favorites.length === 0
              ? 'Save movies you want to revisit anytime.'
              : `${favorites.length} ${
                  favorites.length === 1 ? 'movie' : 'movies'
                } saved locally in your browser.`}
          </p>
        </div>

        {favorites.length > 0 && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onClearFavorites}
          >
            Clear All
          </button>
        )}
      </div>

      {favorites.length === 0 ? (
        <EmptyState
          title="No favorites yet"
          message="Tap the heart icon on any movie card to save it to your favorites list."
          action={
            <Link to="/" className="btn-primary">
              Discover Movies
            </Link>
          }
        />
      ) : (
        <MovieGrid
          movies={favorites}
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
        />
      )}
    </div>
  );
}
