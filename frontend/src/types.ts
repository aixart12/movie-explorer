export interface Person {
  id: number;
  name: string;
  bio?: string;
  birth_year?: number;
  role?: string;
}
export interface Genre {
  id: number;
  name: string;
  movie_count?: number;
}
export interface Review {
  id: number;
  author: string;
  rating: number;
  body: string;
  created_at: string;
}
export interface Movie {
  id: number;
  title: string;
  release_year: number;
  synopsis: string;
  poster_url: string;
  backdrop_url: string;
  runtime: number;
  rating: number;
  director: Person;
  genres: Genre[];
  cast: Person[];
  reviews?: Review[];
}
export interface PersonProfile extends Person {
  movies: Movie[];
}
