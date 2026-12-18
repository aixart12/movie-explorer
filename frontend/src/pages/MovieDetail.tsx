import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Clock3, Star } from 'lucide-react';
import { api } from '../lib/api';
import type { Movie, Review } from '../types';
export default function MovieDetail() {
  const { id = '' } = useParams();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [author, setAuthor] = useState('');
  const [body, setBody] = useState('');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  useEffect(() => {
    api
      .movie(id)
      .then(setMovie)
      .catch((e) => setError(e.message));
    const list: number[] = JSON.parse(
      localStorage.getItem('frame-watchlist') || '[]',
    );
    setSaved(list.includes(Number(id)));
  }, [id]);
  const toggle = () => {
    const list: number[] = JSON.parse(
      localStorage.getItem('frame-watchlist') || '[]',
    );
    const next = saved
      ? list.filter((x) => x !== Number(id))
      : [...list, Number(id)];
    localStorage.setItem('frame-watchlist', JSON.stringify(next));
    setSaved(!saved);
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!movie) return;
    try {
      const review = await api.review(movie.id, { author, rating, body });
      setMovie({ ...movie, reviews: [review, ...(movie.reviews || [])] });
      setAuthor('');
      setBody('');
      setMessage('Your note has been added.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not add review.');
    }
  };
  if (error)
    return (
      <div className="page-wrap empty-state">
        <h2>{error}</h2>
        <Link to="/">Back to the collection</Link>
      </div>
    );
  if (!movie)
    return (
      <div className="page-wrap loading-state">Loading film details...</div>
    );
  return (
    <div className="detail-page">
      <div className="detail-back page-wrap">
        <Link to="/">
          <ArrowLeft size={15} /> BACK TO THE COLLECTION
        </Link>
        <button
          className={`detail-save ${saved ? 'is-saved' : ''}`}
          onClick={toggle}
        >
          <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
          {saved ? 'SAVED TO WATCHLIST' : 'SAVE FOR LATER'}
        </button>
      </div>
      <section
        className="detail-hero"
        style={{
          backgroundImage: `linear-gradient(90deg,rgba(18,18,15,.96) 0%,rgba(18,18,15,.76) 47%,rgba(18,18,15,.12) 100%),url(${movie.backdrop_url})`,
        }}
      >
        <div className="detail-hero-inner page-wrap">
          <span className="eyebrow">
            THE FRAME FILE / {String(movie.id).padStart(3, '0')}
          </span>
          <h1>{movie.title}</h1>
          <div className="detail-meta">
            <span>{movie.release_year}</span>
            <span>
              <Clock3 size={14} /> {Math.floor(movie.runtime / 60)}h{' '}
              {movie.runtime % 60}m
            </span>
            <span>
              <Star size={14} fill="currentColor" /> {movie.rating.toFixed(1)} /
              10
            </span>
          </div>
          <p>{movie.synopsis}</p>
          <div className="genre-pills">
            {movie.genres.map((g) => (
              <span key={g.id}>{g.name}</span>
            ))}
          </div>
        </div>
      </section>
      <div className="page-wrap detail-content">
        <section className="detail-main">
          <div className="detail-section">
            <span className="eyebrow">01 / THE PEOPLE</span>
            <h2>Made by, brought to life by.</h2>
            <div className="credit-block">
              <span>DIRECTOR</span>
              <Link to={`/director/${movie.director.id}`}>
                {movie.director.name} ↗
              </Link>
            </div>
            <div className="cast-list">
              {movie.cast.map((person, i) => (
                <div className="cast-row" key={person.id}>
                  <span className="cast-number">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <Link to={`/actor/${person.id}`}>{person.name}</Link>
                  <span>{person.role}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="detail-section reviews-section">
            <span className="eyebrow">02 / THE VIEWERS</span>
            <h2>Leave a little note.</h2>
            <form className="review-form" onSubmit={submit}>
              <input
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Your name"
              />
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                aria-label="Your rating"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} / 5 stars
                  </option>
                ))}
              </select>
              <textarea
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="What did you think?"
                rows={3}
              />
              <button className="dark-button">POST YOUR NOTE ↗</button>
              {message && <small>{message}</small>}
            </form>
            {(movie.reviews || []).map((review: Review) => (
              <article className="review" key={review.id}>
                <div>
                  <strong>{review.author}</strong>
                  <span>
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                  </span>
                </div>
                <p>{review.body}</p>
              </article>
            ))}
          </div>
        </section>
        <aside className="detail-poster">
          <img src={movie.poster_url} alt={`${movie.title} poster`} />
          <span>ONE TO REMEMBER.</span>
        </aside>
      </div>
    </div>
  );
}
