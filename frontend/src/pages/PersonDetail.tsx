import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { api } from '../lib/api';
import type { PersonProfile } from '../types';
import MovieCard from '../components/MovieCard';
export default function PersonDetail() {
  const { id = '' } = useParams();
  const location = useLocation();
  const isActor = location.pathname.startsWith('/actor');
  const [person, setPerson] = useState<PersonProfile | null>(null);
  const [saved, setSaved] = useState<number[]>(
    JSON.parse(localStorage.getItem('frame-watchlist') || '[]'),
  );
  useEffect(() => {
    (isActor ? api.actor(id) : api.director(id))
      .then(setPerson)
      .catch(() => setPerson(null));
  }, [id, isActor]);
  const toggle = (movieId: number) =>
    setSaved((current) => {
      const next = current.includes(movieId)
        ? current.filter((x) => x !== movieId)
        : [...current, movieId];
      localStorage.setItem('frame-watchlist', JSON.stringify(next));
      return next;
    });
  if (!person)
    return (
      <div className="page-wrap loading-state">
        No profile found. <Link to="/people">Browse people</Link>
      </div>
    );
  return (
    <div className="page-wrap person-detail">
      <Link className="back-link" to="/people">
        ← ALL PEOPLE
      </Link>
      <span className="eyebrow">
        {isActor ? 'PERFORMER' : 'FILMMAKER'} / PROFILE
      </span>
      <h1>
        {person.name}
        <span className="accent-dot">.</span>
      </h1>
      <p className="person-bio">{person.bio}</p>
      <div className="person-film-heading">
        <h2>{isActor ? 'On screen' : 'Behind the camera'}</h2>
        <span>{person.movies.length} TITLES</span>
      </div>
      <div className="movie-grid">
        {person.movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            saved={saved.includes(movie.id)}
            onToggle={toggle}
          />
        ))}
      </div>
    </div>
  );
}
