from fastapi.testclient import TestClient
from app.main import app
client = TestClient(app)

def test_health():
    assert client.get('/api/health').status_code == 200

def test_products():
    data = client.get('/api/products').json()
    assert data['total'] >= 1

def test_ai():
    data = client.post('/api/ai/chat', json={'message':'laptop under ₹60000'}).json()
    assert 'products' in data

def test_demo_login_accepts_public_credentials():
    response = client.post('/api/auth/login', json={
        'email': 'demo@smartbazaar.test',
        'password': 'BazaarDemo123!',
    })
    assert response.status_code == 200
    assert response.json()['email'] == 'demo@smartbazaar.test'

def test_demo_login_rejects_invalid_password():
    response = client.post('/api/auth/login', json={
        'email': 'demo@smartbazaar.test',
        'password': 'wrong-password',
    })
    assert response.status_code == 401
