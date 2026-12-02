import { useCallback, useEffect, useRef, useState } from 'react';
import { MovieGrid } from '../components/MovieGrid';
import {
  EmptyState,
  ErrorState,
  LoadingGrid,
  LoadingMoreSpinner,
} from '../components/StateViews';
import { useDebounce } from '../hooks/useDebounce';
import {
  DEFAULT_DISCOVERY_QUERY,
  deduplicateMovies,
  getCuratedMovies,
  searchMovies,
} from '../services/omdb';

export function HomePage({
  searchQuery,
  onClearSearch,
  isFavorite,
  onToggleFavorite,
}) {
  const debouncedQuery = useDebounce(searchQuery.trim(), 500);

  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  const sentinelRef = useRef(null);

  const hasMore = page < totalPages;
  const isSearching = debouncedQuery.length > 0;

  // Reset pagination when the debounced search query changes
  useEffect(() => {
    setMovies([]);
    setPage(1);
    setTotalPages(1);
    setError(null);
  }, [debouncedQuery]);

  // Fetch curated default movies or search results for the active page & query
  useEffect(() => {
    const controller = new AbortController();
    const isInitialPage = page === 1;

    if (isInitialPage) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError(null);

    const request = isSearching
      ? searchMovies(debouncedQuery, page, controller.signal)
      : getCuratedMovies(page, controller.signal);

    request
      .then((data) => {
        const incoming = Array.isArray(data?.results) ? data.results : [];
        setTotalPages(Math.max(1, data?.totalPages || 1));
        setMovies((prev) =>
          isInitialPage
            ? deduplicateMovies(incoming)
            : deduplicateMovies([...prev, ...incoming])
        );
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load movies right now.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      });

    return () => controller.abort();
  }, [debouncedQuery, isSearching, page, retryToken]);

  const loadNextPage = useCallback(() => {
    if (loading || loadingMore || error || !hasMore) return;
    setPage((prev) => prev + 1);
  }, [loading, loadingMore, error, hasMore]);

  // Native IntersectionObserver for infinite scrolling
  useEffect(() => {
    const target = sentinelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadNextPage();
        }
      },
      { rootMargin: '250px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [loadNextPage]);

  const handleRetry = () => {
    setRetryToken((prev) => prev + 1);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <span className="page-eyebrow">
            {isSearching ? 'Search Results' : 'Curated Discovery'}
          </span>
          <h1 className="page-title">
            {isSearching
              ? `Results for "${debouncedQuery}"`
              : 'Featured Movies'}
          </h1>
          <p className="page-subtitle">
            {isSearching
              ? 'Showing matching titles from OMDb. Hover or tap a card badge to load its IMDb rating.'
              : `OMDb does not provide a Popular endpoint — showing curated "${DEFAULT_DISCOVERY_QUERY}" results. Use search above to explore any title.`}
          </p>
        </div>

        {isSearching && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onClearSearch}
          >
            Back to Featured
          </button>
        )}
      </div>

      {loading ? (
        <LoadingGrid count={10} />
      ) : error && movies.length === 0 ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : movies.length === 0 ? (
        <EmptyState
          title="No movies found"
          message={
            isSearching
              ? `We couldn't find any movies matching "${debouncedQuery}".`
              : 'No curated movies are available at the moment.'
          }
          action={
            isSearching && (
              <button
                type="button"
                className="btn-primary"
                onClick={onClearSearch}
              >
                Clear Search
              </button>
            )
          }
        />
      ) : (
        <>
          <MovieGrid
            movies={movies}
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
          />

          {error && movies.length > 0 && (
            <ErrorState message={error} onRetry={handleRetry} />
          )}

          {loadingMore && <LoadingMoreSpinner />}

          {!hasMore && movies.length > 0 && (
            <p
              style={{
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: '0.88rem',
                marginTop: '32px',
              }}
            >
              You&apos;ve reached the end of the list.
            </p>
          )}

          <div ref={sentinelRef} style={{ height: '1px' }} aria-hidden="true" />
        </>
      )}
    </div>
  );
}
