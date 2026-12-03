# AI Smart Bazaar

AI-powered multi-vendor e-commerce marketplace for a final-year B.Tech project.

## Included
- Next.js + TypeScript frontend
- FastAPI backend
- PostgreSQL-ready database layer
- JWT authentication foundation
- Customer, seller and admin dashboards
- Product catalog, search, cart and orders
- AI shopping assistant API with deterministic fallback
- Semantic/RAG-ready architecture
- Recommendation endpoint
- Docker Compose
- Seed data
- Swagger/OpenAPI

## Quick start

### Docker
```bash
docker compose up --build
```
Frontend: http://localhost:3000
API: http://localhost:8000
Docs: http://localhost:8000/docs

### Local frontend
```bash
cd frontend
npm install
npm run dev
```

### Local backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Copy `.env.example` to `.env`. AI and payment integrations are provider-ready and safely fall back to demo behavior when keys are missing.

## Demo accounts
Use these public demo credentials on the sign-in page:

- Email: `demo@smartbazaar.test`
- Password: `BazaarDemo123!`

They are intentionally public and for local testing only. The demo token does not protect other routes and must not be used for production authentication.

## Architecture
```text
Next.js UI -> FastAPI -> Services -> PostgreSQL / Redis
                         |-> AI provider
                         |-> RAG / pgvector
                         |-> Payments
                         |-> Notifications
```

## Production checklist
- Configure a real PostgreSQL instance and Redis.
- Set strong JWT secrets.
- Configure Gemini/OpenAI credentials.
- Configure Razorpay credentials and server-side webhooks.
- Configure Cloudinary/S3 and email provider.
- Add HTTPS, monitoring, backups and rate limiting at the edge.
