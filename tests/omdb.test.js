import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  clearDetailsCache,
  deduplicateMovies,
  getPosterUrl,
  normalizeOmdbMovie,
} from '../src/services/omdb.js';

describe('OMDb Service Helpers', () => {
  it('normalizes a raw OMDb search movie object', () => {
    const raw = {
      Title: 'Inception',
      Year: '2010',
      imdbID: 'tt1375666',
      Type: 'movie',
      Poster: 'https://m.media-amazon.com/images/M/inception.jpg',
    };

    const normalized = normalizeOmdbMovie(raw);
    assert.deepEqual(normalized, {
      imdbID: 'tt1375666',
      Title: 'Inception',
      Year: '2010',
      Poster: 'https://m.media-amazon.com/images/M/inception.jpg',
      imdbRating: null,
      Type: 'movie',
    });
  });

  it('converts "N/A" Poster and imdbRating to null', () => {
    const normalized = normalizeOmdbMovie({
      Title: 'Unknown Film',
      Year: '2022',
      imdbID: 'tt0000001',
      Poster: 'N/A',
      imdbRating: 'N/A',
    });

    assert.equal(normalized.Poster, null);
    assert.equal(normalized.imdbRating, null);
    assert.equal(getPosterUrl('N/A'), null);
    assert.equal(
      getPosterUrl('https://example.com/poster.jpg'),
      'https://example.com/poster.jpg'
    );
  });

  it('deduplicates movies by imdbID', () => {
    const list = [
      { imdbID: 'tt1', Title: 'One' },
      { imdbID: 'tt2', Title: 'Two' },
      { imdbID: 'tt1', Title: 'One Duplicate' },
      null,
    ];

    const unique = deduplicateMovies(list);
    assert.equal(unique.length, 2);
    assert.deepEqual(
      unique.map((m) => m.imdbID),
      ['tt1', 'tt2']
    );
  });

  it('clears details cache without throwing', () => {
    assert.doesNotThrow(() => clearDetailsCache());
  });
});
