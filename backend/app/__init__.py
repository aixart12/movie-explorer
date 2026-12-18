"""Movie Explorer application factory."""
from flask import Flask, jsonify, request
from flask_cors import CORS
from .db import get_db, init_db


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.update(test_config or {})
    CORS(app)
    with app.app_context():
        init_db()

    def one_or_404(row, label):
        if row is None:
            return jsonify({'error': f'{label} not found'}), 404
        return row

    def movie_payload(db, movie):
        item = dict(movie)
        item['director'] = dict(db.execute('SELECT id, name FROM directors WHERE id=?', (item['director_id'],)).fetchone())
        item['genres'] = [dict(r) for r in db.execute('SELECT g.id, g.name FROM genres g JOIN movie_genres mg ON g.id=mg.genre_id WHERE mg.movie_id=? ORDER BY g.name', (item['id'],))]
        item['cast'] = [dict(r) for r in db.execute('SELECT a.id, a.name, ma.role FROM actors a JOIN movie_actors ma ON a.id=ma.actor_id WHERE ma.movie_id=? ORDER BY a.name', (item['id'],))]
        return item

    @app.get('/api/health')
    def health():
        return {'status': 'ok', 'service': 'movie-explorer-api'}

    @app.get('/api/movies')
    def movies():
        """List movies. All filters are applied in SQL, not in the browser."""
        db = get_db()
        clauses, params = [], []
        search = request.args.get('search', '').strip()
        genre = request.args.get('genre', '').strip()
        director = request.args.get('director', '').strip()
        actor = request.args.get('actor', '').strip()
        year = request.args.get('year', '').strip()
        if search:
            clauses.append('LOWER(m.title) LIKE ?'); params.append(f'%{search.lower()}%')
        if genre:
            clauses.append('EXISTS (SELECT 1 FROM movie_genres mg JOIN genres g ON g.id=mg.genre_id WHERE mg.movie_id=m.id AND LOWER(g.name)=LOWER(?))'); params.append(genre)
        if director:
            clauses.append('EXISTS (SELECT 1 FROM directors d WHERE d.id=m.director_id AND LOWER(d.name) LIKE LOWER(?))'); params.append(f'%{director}%')
        if actor:
            clauses.append('EXISTS (SELECT 1 FROM movie_actors ma JOIN actors a ON a.id=ma.actor_id WHERE ma.movie_id=m.id AND LOWER(a.name) LIKE LOWER(?))'); params.append(f'%{actor}%')
        if year:
            try:
                clauses.append('m.release_year=?'); params.append(int(year))
            except ValueError:
                db.close(); return jsonify({'error': 'year must be a valid integer'}), 400
        sql = 'SELECT m.* FROM movies m' + (' WHERE ' + ' AND '.join(clauses) if clauses else '') + ' ORDER BY m.release_year DESC, m.title ASC'
        rows = db.execute(sql, params).fetchall()
        result = [movie_payload(db, row) for row in rows]
        db.close()
        return jsonify({'items': result, 'count': len(result)})

    @app.get('/api/movies/<int:movie_id>')
    def movie_detail(movie_id):
        db = get_db(); row = db.execute('SELECT * FROM movies WHERE id=?', (movie_id,)).fetchone()
        if row is None:
            db.close(); return jsonify({'error': 'Movie not found'}), 404
        item = movie_payload(db, row)
        item['reviews'] = [dict(r) for r in db.execute('SELECT * FROM reviews WHERE movie_id=? ORDER BY created_at DESC', (movie_id,))]
        db.close(); return jsonify(item)

    @app.post('/api/movies/<int:movie_id>/reviews')
    def add_review(movie_id):
        data = request.get_json(silent=True) or {}
        author, body, rating = str(data.get('author', '')).strip(), str(data.get('body', '')).strip(), data.get('rating')
        if not author or not body or not isinstance(rating, int) or not 1 <= rating <= 5:
            return jsonify({'error': 'author, body and an integer rating from 1 to 5 are required'}), 400
        db = get_db()
        if db.execute('SELECT 1 FROM movies WHERE id=?', (movie_id,)).fetchone() is None:
            db.close(); return jsonify({'error': 'Movie not found'}), 404
        cursor = db.execute('INSERT INTO reviews(movie_id, author, rating, body) VALUES (?, ?, ?, ?)', (movie_id, author, rating, body))
        review = dict(db.execute('SELECT * FROM reviews WHERE id=?', (cursor.lastrowid,)).fetchone())
        db.commit(); db.close(); return jsonify(review), 201

    @app.get('/api/actors')
    def actors():
        db = get_db(); movie = request.args.get('movie', '').strip(); genre = request.args.get('genre', '').strip()
        sql = 'SELECT DISTINCT a.* FROM actors a'
        clauses, params = [], []
        if movie:
            sql += ' JOIN movie_actors ma ON ma.actor_id=a.id JOIN movies m ON m.id=ma.movie_id'
            clauses.append('(LOWER(m.title) LIKE LOWER(?) OR CAST(m.id AS TEXT)=?)'); params.extend([f'%{movie}%', movie])
        if genre:
            sql += ' JOIN movie_actors ma2 ON ma2.actor_id=a.id JOIN movie_genres mg ON mg.movie_id=ma2.movie_id JOIN genres g ON g.id=mg.genre_id'
            clauses.append('LOWER(g.name)=LOWER(?)'); params.append(genre)
        sql += (' WHERE ' + ' AND '.join(clauses) if clauses else '') + ' ORDER BY a.name'
        rows = db.execute(sql, params).fetchall(); output = []
        for row in rows:
            item = dict(row); item['movies'] = [dict(r) for r in db.execute('SELECT m.id,m.title,m.release_year,m.poster_url FROM movies m JOIN movie_actors ma ON ma.movie_id=m.id WHERE ma.actor_id=? ORDER BY m.release_year DESC', (row['id'],))]; output.append(item)
        db.close(); return jsonify({'items': output, 'count': len(output)})

    @app.get('/api/actors/<int:actor_id>')
    def actor_detail(actor_id):
        db = get_db(); row = db.execute('SELECT * FROM actors WHERE id=?', (actor_id,)).fetchone()
        if row is None: db.close(); return jsonify({'error': 'Actor not found'}), 404
        item = dict(row); item['movies'] = [movie_payload(db, r) for r in db.execute('SELECT m.* FROM movies m JOIN movie_actors ma ON ma.movie_id=m.id WHERE ma.actor_id=? ORDER BY m.release_year DESC', (actor_id,)).fetchall()]
        db.close(); return jsonify(item)

    @app.get('/api/directors')
    def directors():
        db = get_db(); rows = db.execute('SELECT * FROM directors ORDER BY name').fetchall(); items=[]
        for row in rows:
            item=dict(row); item['movies']=[dict(r) for r in db.execute('SELECT id,title,release_year,poster_url FROM movies WHERE director_id=? ORDER BY release_year DESC',(row['id'],))]; items.append(item)
        db.close(); return jsonify({'items':items,'count':len(items)})

    @app.get('/api/directors/<int:director_id>')
    def director_detail(director_id):
        db=get_db(); row=db.execute('SELECT * FROM directors WHERE id=?',(director_id,)).fetchone()
        if row is None: db.close(); return jsonify({'error':'Director not found'}),404
        item=dict(row); item['movies']=[movie_payload(db,r) for r in db.execute('SELECT * FROM movies WHERE director_id=? ORDER BY release_year DESC',(director_id,)).fetchall()]
        db.close(); return jsonify(item)

    @app.get('/api/genres')
    def genres():
        db=get_db(); rows=[dict(r) for r in db.execute('SELECT g.id,g.name,COUNT(mg.movie_id) AS movie_count FROM genres g LEFT JOIN movie_genres mg ON mg.genre_id=g.id GROUP BY g.id ORDER BY g.name')]; db.close(); return jsonify({'items':rows})

    @app.get('/api/openapi.json')
    def openapi():
        return jsonify({'openapi':'3.0.3','info':{'title':'Movie Explorer API','version':'1.0.0','description':'Explore movies, cast, directors, genres and reviews.'},'servers':[{'url':'/'}],'paths':{
          '/api/movies':{'get':{'summary':'List and filter movies','parameters':[{'name':n,'in':'query','schema':{'type':'string'}} for n in ['search','genre','director','actor','year']],'responses':{'200':{'description':'Filtered movie collection'},'400':{'description':'Invalid year'}}}},
          '/api/movies/{movie_id}':{'get':{'summary':'Movie details','parameters':[{'name':'movie_id','in':'path','required':True,'schema':{'type':'integer'}}],'responses':{'200':{'description':'Movie details'},'404':{'description':'Not found'}}}},
          '/api/actors':{'get':{'summary':'List actors; filter by movie or genre','responses':{'200':{'description':'Actor collection'}}}},
          '/api/actors/{actor_id}':{'get':{'summary':'Actor profile','responses':{'200':{'description':'Actor profile'}}}},
          '/api/directors':{'get':{'summary':'List directors','responses':{'200':{'description':'Director collection'}}}},
          '/api/directors/{director_id}':{'get':{'summary':'Director profile','responses':{'200':{'description':'Director profile'}}}},
          '/api/genres':{'get':{'summary':'List genres','responses':{'200':{'description':'Genre collection'}}}},
          '/api/movies/{movie_id}/reviews':{'post':{'summary':'Add a review','responses':{'201':{'description':'Review created'},'400':{'description':'Invalid review'}}}}
        }})

    @app.get('/docs')
    def docs():
        return '<!doctype html><html><head><title>Movie Explorer API</title><link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"></head><body><div id="swagger-ui"></div><script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script><script>SwaggerUIBundle({url:"/api/openapi.json",dom_id:"#swagger-ui"})</script></body></html>'

    return app
