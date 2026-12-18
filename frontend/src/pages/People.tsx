import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import type { PersonProfile } from '../types';
export default function People() {
  const [actors, setActors] = useState<PersonProfile[]>([]);
  const [directors, setDirectors] = useState<PersonProfile[]>([]);
  const [kind, setKind] = useState<'actors' | 'directors'>('actors');
  useEffect(() => {
    api
      .actors()
      .then((r) => setActors(r.items))
      .catch(() => {});
    api
      .directors()
      .then((r) => setDirectors(r.items))
      .catch(() => {});
  }, []);
  const people = kind === 'actors' ? actors : directors;
  return (
    <div className="page-wrap people-page">
      <div className="page-intro">
        <span className="eyebrow">THE CREDITS / 002</span>
        <h1>
          People behind
          <br />
          <em>the pictures.</em>
        </h1>
        <p>
          Films are made by people. Meet some of the storytellers and performers
          who make this collection what it is.
        </p>
      </div>
      <div className="people-tabs">
        <button
          className={kind === 'actors' ? 'active' : ''}
          onClick={() => setKind('actors')}
        >
          ACTORS <span>{actors.length}</span>
        </button>
        <button
          className={kind === 'directors' ? 'active' : ''}
          onClick={() => setKind('directors')}
        >
          DIRECTORS <span>{directors.length}</span>
        </button>
      </div>
      <div className="people-grid">
        {people.map((person) => (
          <Link
            className="person-card"
            to={`/${kind === 'actors' ? 'actor' : 'director'}/${person.id}`}
            key={person.id}
          >
            <span className="person-index">
              PERSON / {String(person.id).padStart(2, '0')}
            </span>
            <h2>{person.name}</h2>
            <p>{person.bio}</p>
            <span className="person-films">
              {person.movies?.length || 0} FILM
              {person.movies?.length === 1 ? '' : 'S'} IN THE LIBRARY ↗
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
