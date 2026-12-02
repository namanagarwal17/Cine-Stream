import './StateViews.css';

export function LoadingGrid({ count = 12 }) {
  return (
    <div className="skeleton-grid" aria-busy="true" aria-label="Loading movies">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-card">
          <div className="skeleton-poster shimmer" />
          <div className="skeleton-body">
            <div className="skeleton-line skeleton-title shimmer" />
            <div className="skeleton-line skeleton-meta shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function LoadingMoreSpinner() {
  return (
    <div className="loading-more" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>Loading more movies...</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-box" role="alert">
      <div className="state-icon state-icon-error" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="32"
          height="32"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <h2 className="state-title">Something went wrong</h2>
      <p className="state-message">{message}</p>
      {onRetry && (
        <button type="button" className="btn-primary" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="state-box">
      <div className="state-icon" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="32"
          height="32"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      </div>
      <h2 className="state-title">{title}</h2>
      <p className="state-message">{message}</p>
      {action}
    </div>
  );
}
