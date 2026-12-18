import os
import tempfile
import pytest

@pytest.fixture()
def client():
    handle, path = tempfile.mkstemp()
    os.close(handle)
    os.environ['DATABASE_PATH'] = path
    from app import create_app
    app = create_app({'TESTING': True})
    with app.test_client() as client:
        yield client
    os.unlink(path)
    os.environ.pop('DATABASE_PATH', None)


def test_movie_list_and_relationships(client):
    response = client.get('/api/movies')
    assert response.status_code == 200
    data = response.get_json()
    assert data['count'] >= 5
    assert data['items'][0]['director']['name']
    assert data['items'][0]['genres']
    assert data['items'][0]['cast']


def test_backend_genre_filter(client):
    response = client.get('/api/movies?genre=Science%20Fiction')
    assert response.status_code == 200
    assert all(any(g['name'] == 'Science Fiction' for g in m['genres']) for m in response.get_json()['items'])


def test_invalid_year_and_missing_movie(client):
    assert client.get('/api/movies?year=twenty').status_code == 400
    assert client.get('/api/movies/9999').status_code == 404


def test_review_validation_and_creation(client):
    assert client.post('/api/movies/1/reviews', json={'author':'A','rating':9,'body':'No'}).status_code == 400
    response = client.post('/api/movies/1/reviews', json={'author':'A','rating':5,'body':'Lovely film'})
    assert response.status_code == 201
    assert response.get_json()['body'] == 'Lovely film'
