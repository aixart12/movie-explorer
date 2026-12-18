"""SQLite connection and schema helpers for Movie Explorer."""
import os
import sqlite3
from pathlib import Path

DB_PATH = os.getenv("DATABASE_PATH", str(Path(__file__).resolve().parent.parent / "movie_explorer.db"))


def get_db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def init_db():
    """Create a normalized schema and seed a small, useful catalogue."""
    db = get_db()
    db.executescript("""
    CREATE TABLE IF NOT EXISTS directors (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, bio TEXT NOT NULL DEFAULT '',
      birth_year INTEGER
    );
    CREATE TABLE IF NOT EXISTS actors (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, bio TEXT NOT NULL DEFAULT '',
      birth_year INTEGER
    );
    CREATE TABLE IF NOT EXISTS genres (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE
    );
    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY, title TEXT NOT NULL, release_year INTEGER NOT NULL,
      synopsis TEXT NOT NULL, poster_url TEXT NOT NULL, backdrop_url TEXT NOT NULL,
      runtime INTEGER NOT NULL, rating REAL NOT NULL DEFAULT 0,
      director_id INTEGER NOT NULL REFERENCES directors(id)
    );
    CREATE TABLE IF NOT EXISTS movie_genres (
      movie_id INTEGER REFERENCES movies(id) ON DELETE CASCADE,
      genre_id INTEGER REFERENCES genres(id), PRIMARY KEY(movie_id, genre_id)
    );
    CREATE TABLE IF NOT EXISTS movie_actors (
      movie_id INTEGER REFERENCES movies(id) ON DELETE CASCADE,
      actor_id INTEGER REFERENCES actors(id), role TEXT NOT NULL DEFAULT '',
      PRIMARY KEY(movie_id, actor_id)
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT, movie_id INTEGER NOT NULL REFERENCES movies(id),
      author TEXT NOT NULL, rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      body TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_movies_year ON movies(release_year);
    CREATE INDEX IF NOT EXISTS idx_movie_genres_genre ON movie_genres(genre_id);
    CREATE INDEX IF NOT EXISTS idx_movie_actors_actor ON movie_actors(actor_id);
    """)
    if db.execute("SELECT COUNT(*) FROM movies").fetchone()[0] == 0:
        directors = [(1, 'Denis Villeneuve', 'Canadian filmmaker known for atmospheric science fiction.', 1967),
                     (2, 'Greta Gerwig', 'Writer and director whose work explores identity and growing up.', 1983),
                     (3, 'Christopher Nolan', 'Filmmaker known for ambitious, intricate narratives.', 1970),
                     (4, 'Bong Joon-ho', 'South Korean filmmaker blending social commentary and genre.', 1969),
                     (5, 'Sofia Coppola', 'Director focused on intimate character studies.', 1971)]
        actors = [(1, 'Timothée Chalamet', 'Actor known for expressive, character-led performances.', 1995),
                  (2, 'Zendaya', 'Actor and producer.', 1996), (3, 'Florence Pugh', 'British actor.', 1996),
                  (4, 'Cillian Murphy', 'Irish actor.', 1976), (5, 'Robert Pattinson', 'English actor.', 1986),
                  (6, 'Song Kang-ho', 'South Korean actor.', 1967), (7, 'Scarlett Johansson', 'American actor.', 1984),
                  (8, 'Bill Murray', 'American actor and comedian.', 1950), (9, 'Margot Robbie', 'Australian actor and producer.', 1990)]
        genres = [(1, 'Science Fiction'), (2, 'Drama'), (3, 'Thriller'), (4, 'Comedy'),
                  (5, 'Adventure'), (6, 'Mystery'), (7, 'Crime')]
        movies = [
          (1, 'Dune: Part Two', 2024, 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.', 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg', 'https://image.tmdb.org/t/p/w1280/xOMo8BRK7PfcJv9JCNXj3rXw0B.jpg', 166, 8.6, 1),
          (2, 'Oppenheimer', 2023, 'The story of J. Robert Oppenheimer and his role in the development of the atomic bomb.', 'https://image.tmdb.org/t/p/w500/ptpr0kGAckfQkJeJIt8st5dglvd.jpg', 'https://image.tmdb.org/t/p/w1280/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg', 180, 8.3, 3),
          (3, 'Past Lives', 2023, 'Two deeply connected childhood friends are wrested apart after one family emigrates from South Korea.', 'https://image.tmdb.org/t/p/w500/k3waqVXSnvCZWfJYNtdamTgTtTA.jpg', 'https://image.tmdb.org/t/p/w1280/8p3mhjyLjHKtaAv8tFKfvEBwG9m.jpg', 106, 7.9, 5),
          (4, 'Barbie', 2023, 'Barbie and Ken are having the time of their lives in the colourful world of Barbie Land.', 'https://image.tmdb.org/t/p/w500/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg', 'https://image.tmdb.org/t/p/w1280/ctMserH8g2SeOAnCw5gFjdQF8mo.jpg', 114, 7.0, 2),
          (5, 'Parasite', 2019, 'Greed and class discrimination threaten the newly formed symbiotic relationship between a wealthy family and a poorer one.', 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', 'https://image.tmdb.org/t/p/w1280/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg', 132, 8.5, 4),
          (6, 'The Batman', 2022, 'When a sadistic killer leaves behind a trail of clues, Batman begins to uncover corruption in Gotham City.', 'https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg', 'https://image.tmdb.org/t/p/w1280/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg', 176, 7.8, 3),
          (7, 'Little Women', 2019, 'The March sisters navigate love, ambition and family in post-Civil War America.', 'https://image.tmdb.org/t/p/w500/yn5ihODtZ7ofn8pDYfxCmxh8TW.jpg', 'https://image.tmdb.org/t/p/w1280/3u5F4W4y6Gq9vF1yKzvYV7yYQ9p.jpg', 135, 7.8, 2),
          (8, 'Lost in Translation', 2003, 'A faded movie star and a neglected young woman find unexpected companionship in Tokyo.', 'https://image.tmdb.org/t/p/w500/4k4YzYj6J9b9Y1f5nJ4mQ0b7z5V.jpg', 'https://image.tmdb.org/t/p/w1280/9wZ6s6f2v4eQ8b5h7m0K6d9n2xA.jpg', 102, 7.7, 5)
        ]
        db.executemany('INSERT INTO directors VALUES (?, ?, ?, ?)', directors)
        db.executemany('INSERT INTO actors VALUES (?, ?, ?, ?)', actors)
        db.executemany('INSERT INTO genres VALUES (?, ?)', genres)
        db.executemany('INSERT INTO movies VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', movies)
        movie_genres = [(1,1),(1,5),(2,2),(2,3),(3,2),(4,4),(4,2),(5,3),(5,7),(5,2),(6,3),(6,7),(6,1),(7,2),(7,4),(8,2),(8,4)]
        movie_actors = [(1,1,'Paul Atreides'),(1,2,'Chani'),(2,4,'J. Robert Oppenheimer'),(2,3,'Jean Tatlock'),
                        (3,1,'Arthur'),(4,9,'Barbie'),(4,2,'Barbie'),(5,6,'Kim Ki-taek'),(6,5,'Bruce Wayne'),
                        (7,3,'Amy March'),(8,8,'Bob Harris'),(8,7,'Charlotte')]
        db.executemany('INSERT INTO movie_genres VALUES (?, ?)', movie_genres)
        db.executemany('INSERT INTO movie_actors VALUES (?, ?, ?)', movie_actors)
        db.executemany('INSERT INTO reviews(movie_id, author, rating, body) VALUES (?, ?, ?, ?)', [
          (1,'Mira',5,'A huge film that still finds room for quiet, human moments.'),
          (5,'Arjun',5,'Every frame has something to say. Brilliantly controlled.'),
          (3,'Leah',4,'A tender film that stays with you long after it ends.')])
    db.commit()
    db.close()
