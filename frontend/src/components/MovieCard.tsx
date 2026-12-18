import { Link } from 'react-router-dom';
import { Bookmark, Star } from 'lucide-react';
import type { Movie } from '../types';
export default function MovieCard({
  movie,
  saved,
  onToggle,
}: {
  movie: Movie;
  saved: boolean;
  onToggle: (id: number) => void;
}) {
  return (
    <article className="movie-card">
      <div className="poster-wrap">
        <Link to={`/movie/${movie.id}`}>
          <img
            className="poster"
            src={movie.poster_url}
            alt={`${movie.title} poster`}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src =
                'https://placehold.co/500x750/24241f/f2eee5?text=FRAME';
            }}
          />
        </Link>
        <button
          className={`save-button ${saved ? 'is-saved' : ''}`}
          onClick={() => onToggle(movie.id)}
          aria-label={saved ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <span className="poster-index">
          F / {String(movie.id).padStart(2, '0')}
        </span>
      </div>
      <div className="movie-card-copy">
        <div className="movie-card-meta">
          <span>{movie.release_year}</span>
          <span className="rating">
            <Star size={12} fill="currentColor" /> {movie.rating.toFixed(1)}
          </span>
        </div>
        <Link className="movie-title" to={`/movie/${movie.id}`}>
          {movie.title}
        </Link>
        <p>
          {movie.genres
            .slice(0, 2)
            .map((g) => g.name)
            .join(' · ')}
        </p>
        <span className="director-line">A film by {movie.director.name}</span>
      </div>
    </article>
  );
}
