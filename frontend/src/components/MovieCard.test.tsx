import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MovieCard from './MovieCard';
import type { Movie } from '../types';
const movie: Movie = {
  id: 1,
  title: 'A Good Film',
  release_year: 2024,
  synopsis: 'A story.',
  poster_url: '/poster.jpg',
  backdrop_url: '/backdrop.jpg',
  runtime: 100,
  rating: 8.2,
  director: { id: 1, name: 'A Director' },
  genres: [{ id: 1, name: 'Drama' }],
  cast: [],
};
describe('MovieCard', () => {
  it('shows a movie and its metadata', () => {
    render(
      <MemoryRouter>
        <MovieCard movie={movie} saved={false} onToggle={() => {}} />
      </MemoryRouter>,
    );
    expect(screen.getByText('A Good Film')).toBeInTheDocument();
    expect(screen.getByText('A film by A Director')).toBeInTheDocument();
  });
  it('calls the watchlist handler', () => {
    const toggle = vi.fn();
    render(
      <MemoryRouter>
        <MovieCard movie={movie} saved={false} onToggle={toggle} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Add to watchlist' }));
    expect(toggle).toHaveBeenCalledWith(1);
  });
});
