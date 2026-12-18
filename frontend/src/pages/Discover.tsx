import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDownRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../lib/api';
import type { Movie, Genre } from '../types';
import MovieCard from '../components/MovieCard';
export default function Discover() {
  const [params, setParams] = useSearchParams();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [search, setSearch] = useState(params.get('search') || '');
  const [genre, setGenre] = useState(params.get('genre') || '');
  const [actor, setActor] = useState(params.get('actor') || '');
  const [director, setDirector] = useState(params.get('director') || '');
  const [year, setYear] = useState(params.get('year') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem('frame-watchlist') || '[]'),
  );
  const [searchParams] = useSearchParams();
  const filters = useMemo(
    () =>
      new URLSearchParams(
        Object.entries({ search, genre, actor, director, year }).filter(
          ([, v]) => v.trim(),
        ),
      ),
    [search, genre, actor, director, year],
  );
  useEffect(() => {
    api
      .genres()
      .then((r) => setGenres(r.items))
      .catch(() => setGenres([]));
  }, []);
  useEffect(() => {
    let live = true;
    setLoading(true);
    api
      .movies(filters)
      .then((r) => {
        if (live) {
          setMovies(r.items);
          setError('');
        }
      })
      .catch((e) => {
        if (live) setError(e.message);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [filters]);
  useEffect(() => {
    if (searchParams.get('focus') === 'search')
      document.getElementById('film-search')?.focus();
  }, [searchParams]);
  const toggleSaved = (id: number) =>
    setSaved((current) => {
      const next = current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id];
      localStorage.setItem('frame-watchlist', JSON.stringify(next));
      return next;
    });
  const clear = () => {
    setSearch('');
    setGenre('');
    setActor('');
    setDirector('');
    setYear('');
    setParams({});
  };
  return (
    <div className="page-wrap">
      <section className="hero">
        <div className="hero-kicker">
          <span className="kicker-rule" /> THE GOOD STUFF, FRAME BY FRAME{' '}
          <span className="hero-issue">VOL. 01 / 2026</span>
        </div>
        <div className="hero-grid">
          <div>
            <h1>
              Find your
              <br />
              <em>next favourite.</em>
            </h1>
            <p className="hero-intro">
              A little corner of the internet for people who still love the
              feeling of a great film. Browse the collection, follow the people
              behind it, and keep a list for later.
            </p>
            <a href="#collection" className="hero-link">
              EXPLORE THE COLLECTION <ArrowDownRight size={17} />
            </a>
          </div>
          <div className="hero-feature">
            <img
              src="https://image.tmdb.org/t/p/w1280/xOMo8BRK7PfcJv9JCNXj3rXw0B.jpg"
              alt="Desert landscape from Dune: Part Two"
            />
            <div className="feature-caption">
              <span>ON OUR RADAR</span>
              <strong>Dune: Part Two</strong>
              <small>Denis Villeneuve · 2024</small>
            </div>
            <span className="feature-number">01</span>
          </div>
        </div>
        <div className="hero-bottom">
          <span>CURATED FOR THE CURIOUS</span>
          <span>SCROLL TO DISCOVER ↓</span>
        </div>
      </section>
      <section id="collection" className="collection">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE LIBRARY / 001</span>
            <h2>
              The collection<span className="accent-dot">.</span>
            </h2>
          </div>
          <span className="collection-note">
            Good films. No particular order.
          </span>
        </div>
        <div className="filter-panel">
          <div className="search-field">
            <Search size={17} />
            <input
              id="film-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search a title..."
              aria-label="Search movie title"
            />
          </div>
          <div className="filter-selects">
            <label>
              <span>GENRE</span>
              <select value={genre} onChange={(e) => setGenre(e.target.value)}>
                <option value="">All genres</option>
                {genres.map((g) => (
                  <option key={g.id} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>ACTOR</span>
              <input
                value={actor}
                onChange={(e) => setActor(e.target.value)}
                placeholder="Any actor"
              />
            </label>
            <label>
              <span>DIRECTOR</span>
              <input
                value={director}
                onChange={(e) => setDirector(e.target.value)}
                placeholder="Any director"
              />
            </label>
            <label className="year-filter">
              <span>YEAR</span>
              <input
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="e.g. 2023"
                inputMode="numeric"
              />
            </label>
          </div>
          <button className="clear-filters" onClick={clear}>
            <X size={14} /> Clear
          </button>
        </div>
        <div className="results-line">
          <span>
            <SlidersHorizontal size={14} />{' '}
            {loading
              ? 'Finding films...'
              : `${movies.length} FILM${movies.length === 1 ? '' : 'S'} FOUND`}
          </span>
          <span>FILTERS UPDATE THE COLLECTION LIVE</span>
        </div>
        {error ? (
          <div className="empty-state">
            <h3>We couldn't reach the screening room.</h3>
            <p>{error} Check that the backend is running on port 5000.</p>
          </div>
        ) : loading ? (
          <div className="loading-state">
            Loading the collection<span>...</span>
          </div>
        ) : movies.length ? (
          <div className="movie-grid">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                saved={saved.includes(movie.id)}
                onToggle={toggleSaved}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="eyebrow">NOTHING ON THIS REEL</span>
            <h3>No films found.</h3>
            <p>
              Try another title or loosen up those filters. There’s always
              something worth watching.
            </p>
            <button className="text-button" onClick={clear}>
              Clear all filters ↗
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
