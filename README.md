# Notes App — React + Spring Boot (JWT)

Minimal notes app for internship assignment. CRUD for notes with auth.

## Stack
- Backend: Spring Boot 3, JPA, H2, Spring Security (JWT)
- Frontend: React (Vite), Axios

## Run locally
### Prereqs
- Java 17, Maven
- Node 18+

### Backend
```bash
cd backend
mvn spring-boot:run
```
Backend runs on http://localhost:8080 (H2 console at /h2-console).

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on http://localhost:5173

## API
- POST /api/auth/register  → { name, email, password } -> { token }
- POST /api/auth/login     → { email, password } -> { token }
- GET  /api/notes          → list notes (auth)
- POST /api/notes          → create note { title, content } (auth)
- PUT  /api/notes/{id}      → update note { title, content } (auth)
- DELETE /api/notes/{id}   → delete note (auth)

## DB Schema (JPA)
- users(id, name, email, password, role)
- note(id, user_id, title, content, created_at, updated_at)

## Auth choice
JWT (stateless, React-friendly).

## Failure mode & mitigation
Concurrent edits → last-write-wins is risky. Prefer optimistic locking:
add `@Version` or compare `updated_at` before writing and reject if mismatch.

## RAG (brief, per assignment)
- chunk ~500 tokens with 50 overlap
- embeddings: any sentence-transformer or OpenAI
- vector store: FAISS/Pinecone
- retriever: cosine similarity, k=3
- prompt: "Use only context. If missing, say you don't know."
- eval: Recall@k + faithfulness check
