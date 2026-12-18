import type { Movie, PersonProfile, Genre, Review } from '../types';
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  const payload = await response.json();
  if (!response.ok)
    throw new Error(payload.error || 'Something went wrong. Please try again.');
  return payload as T;
}
export const api = {
  movies: (filters = new URLSearchParams()) =>
    request<{ items: Movie[]; count: number }>(`/movies?${filters}`),
  movie: (id: string) => request<Movie>(`/movies/${id}`),
  genres: () => request<{ items: Genre[] }>(`/genres`),
  actors: () => request<{ items: PersonProfile[] }>(`/actors`),
  actor: (id: string) => request<PersonProfile>(`/actors/${id}`),
  directors: () => request<{ items: PersonProfile[] }>(`/directors`),
  director: (id: string) => request<PersonProfile>(`/directors/${id}`),
  review: (
    id: number,
    data: { author: string; rating: number; body: string },
  ) =>
    request<Review>(`/movies/${id}/reviews`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
