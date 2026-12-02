const RESULTS_PER_PAGE = 10;

export const DEFAULT_DISCOVERY_QUERY = 'Batman';

const detailsCache = new Map();
const pendingDetails = new Map();

function getEnvConfig() {
  const env = typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env
    : {};
  return {
    apiKey: env.VITE_OMDB_API_KEY,
    baseUrl: env.VITE_OMDB_BASE_URL || 'https://www.omdbapi.com',
  };
}

/**
 * Validates that an OMDb API key is configured in environment variables.
 */
function ensureApiKey(apiKey) {
  if (!apiKey || apiKey === 'your_api_key_here') {
    throw new Error(
      'OMDb API key is not configured. Please add VITE_OMDB_API_KEY to your .env file.'
    );
  }
}

/**
 * Maps a raw OMDb movie object into a normalized Cine-Stream movie object.
 * @param {object} raw
 */
export function normalizeOmdbMovie(raw) {
  if (!raw) return null;
  const imdbID = raw.imdbID || raw.id;
  if (!imdbID) return null;

  const rawPoster = raw.Poster ?? raw.poster ?? null;
  const poster =
    rawPoster && rawPoster !== 'N/A' ? rawPoster : null;

  const rawRating = raw.imdbRating ?? raw.rating ?? null;
  const rating =
    rawRating && rawRating !== 'N/A' ? String(rawRating) : null;

  return {
    imdbID,
    Title: raw.Title || raw.title || 'Untitled',
    Year: raw.Year || raw.year || 'TBA',
    Poster: poster,
    imdbRating: rating,
    Type: raw.Type || 'movie',
  };
}

/**
 * Deduplicates an array of movie objects by their unique `imdbID`.
 * @param {Array<object>} movies
 */
export function deduplicateMovies(movies) {
  const seen = new Set();
  return movies.filter((movie) => {
    const id = movie?.imdbID || movie?.id;
    if (!id || seen.has(id)) {
      return false;
    }
    seen.add(id);
    return true;
  });
}

/**
 * Returns the poster URL or null when unavailable.
 * @param {string | null | undefined} poster
 */
export function getPosterUrl(poster) {
  if (!poster || poster === 'N/A') return null;
  return poster;
}

/**
 * Searches movies using OMDb's `s` and `page` parameters.
 * @param {string} query
 * @param {number} [page=1]
 * @param {AbortSignal} [signal]
 */
export async function searchMovies(query, page = 1, signal) {
  const { apiKey, baseUrl } = getEnvConfig();
  ensureApiKey(apiKey);

  const trimmed = (query || '').trim();
  if (!trimmed) {
    return { results: [], totalResults: 0, totalPages: 1 };
  }

  const url = new URL(baseUrl);
  url.searchParams.set('apikey', apiKey);
  url.searchParams.set('s', trimmed);
  url.searchParams.set('type', 'movie');
  url.searchParams.set('page', String(page));

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error(`OMDb request failed (${response.status})`);
  }

  const data = await response.json();

  if (data.Response === 'False') {
    const msg = data.Error || 'OMDb request failed';
    if (msg.toLowerCase().includes('movie not found')) {
      return { results: [], totalResults: 0, totalPages: 1 };
    }
    throw new Error(msg);
  }

  const results = Array.isArray(data.Search)
    ? data.Search.map((item) => {
        const normalized = normalizeOmdbMovie(item);
        const cached = normalized ? detailsCache.get(normalized.imdbID) : null;
        return cached
          ? { ...normalized, imdbRating: cached.imdbRating }
          : normalized;
      }).filter(Boolean)
    : [];

  const totalResults = Number(data.totalResults) || results.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / RESULTS_PER_PAGE));

  return { results, totalResults, totalPages };
}

/**
 * Fetches curated default movies since OMDb has no Popular endpoint.
 * @param {number} [page=1]
 * @param {AbortSignal} [signal]
 */
export function getCuratedMovies(page = 1, signal) {
  return searchMovies(DEFAULT_DISCOVERY_QUERY, page, signal);
}

/**
 * Fetches full details (including `imdbRating`) for a single movie by `imdbID`,
 * with in-memory caching and concurrent-request deduplication.
 * @param {string} imdbID
 * @param {AbortSignal} [signal]
 */
export async function getMovieDetails(imdbID, signal) {
  if (!imdbID) return null;

  if (detailsCache.has(imdbID)) {
    return detailsCache.get(imdbID);
  }

  if (pendingDetails.has(imdbID)) {
    return pendingDetails.get(imdbID);
  }

  const { apiKey, baseUrl } = getEnvConfig();
  ensureApiKey(apiKey);

  const url = new URL(baseUrl);
  url.searchParams.set('apikey', apiKey);
  url.searchParams.set('i', imdbID);

  const promise = fetch(url.toString(), { signal })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`OMDb details request failed (${response.status})`);
      }
      const data = await response.json();
      if (data.Response === 'False') {
        throw new Error(data.Error || 'Failed to fetch movie details');
      }
      const normalized = normalizeOmdbMovie(data);
      if (normalized) {
        detailsCache.set(imdbID, normalized);
      }
      return normalized;
    })
    .finally(() => {
      pendingDetails.delete(imdbID);
    });

  pendingDetails.set(imdbID, promise);
  return promise;
}

/**
 * Clears the in-memory movie details cache (useful in tests).
 */
export function clearDetailsCache() {
  detailsCache.clear();
  pendingDetails.clear();
}
