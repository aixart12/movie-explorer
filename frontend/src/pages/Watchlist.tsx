import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import type { Movie } from '../types';
import MovieCard from '../components/MovieCard';
export default function Watchlist() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [saved, setSaved] = useState<number[]>(
    JSON.parse(localStorage.getItem('frame-watchlist') || '[]'),
  );
  useEffect(() => {
    api
      .movies()
      .then((r) => setMovies(r.items))
      .catch(() => {});
  }, []);
  const selected = movies.filter((m) => saved.includes(m.id));
  const toggle = (id: number) =>
    setSaved((current) => {
      const next = current.filter((x) => x !== id);
      localStorage.setItem('frame-watchlist', JSON.stringify(next));
      return next;
    });
  return (
    <div className="page-wrap watchlist-page">
      <span className="eyebrow">YOUR PRIVATE SCREENING ROOM / 003</span>
      <h1>
        For a night
        <br />
        <em>in the future.</em>
      </h1>
      <p>Films you’ve put aside for the right evening.</p>
      {selected.length ? (
        <>
          <div className="results-line">
            <span>
              {selected.length} SAVED FILM{selected.length === 1 ? '' : 'S'}
            </span>
            <span>STORED ON THIS DEVICE</span>
          </div>
          <div className="movie-grid">
            {selected.map((movie) => (
              <MovieCard key={movie.id} movie={movie} saved onToggle={toggle} />
            ))}
          </div>
        </>
      ) : (
        <div className="empty-state">
          <h3>Your list is a blank reel.</h3>
          <p>
            When a film catches your eye, save it here and come back when the
            popcorn is ready.
          </p>
          <Link className="text-button" to="/">
            Find something to watch ↗
          </Link>
        </div>
      )}
    </div>
  );
}
