# TaskFlow — To-Do List (React + Spring Boot + MySQL)

A full-stack To-Do List application with a **React (Vite)** frontend, **Spring Boot 3** REST API backend, and **MySQL** database.

## Project Structure

- `backend/` — Spring Boot 3 (Java 21, Maven, Spring Data JPA, MySQL Connector, Docker)
- `frontend/` — React 18 + Vite
- `render.yaml` — Render Blueprint for deploying the Spring Boot backend

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/todos` | List all tasks |
| `GET` | `/api/todos/{id}` | Get a single task |
| `POST` | `/api/todos` | Create a new task |
| `PUT` | `/api/todos/{id}` | Update a task |
| `PATCH` | `/api/todos/{id}/toggle` | Toggle completed status |
| `DELETE` | `/api/todos/{id}` | Delete a task |
| `GET` | `/api/todos/health` | Health check |

## Local Development

### 1. MySQL Database
Start MySQL locally (default `jdbc:mysql://localhost:3306/todo_db?createDatabaseIfNotExist=true` with `root` / `root`), or override with environment variables:
- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`

### 2. Backend (Spring Boot)
```bash
cd backend
mvn spring-boot:run
```
Runs on `http://localhost:8080`.

### 3. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173` and proxies `/api` to `http://localhost:8080`.

## Deployment

### Backend on Render + MySQL
1. Provision a managed MySQL database (e.g., Aiven, Railway, TiDB Cloud, or Clever Cloud) and copy its JDBC connection string, username, and password.
2. On [Render](https://render.com), create a **New Web Service** (or **Blueprint** using `render.yaml`) connected to this GitHub repository with Root Directory `backend` and Runtime `Docker`.
3. Set environment variables in Render:
   - `DB_URL`: `jdbc:mysql://<host>:<port>/<db>?useSSL=true&requireSSL=true`
   - `DB_USERNAME`: `<your-db-user>`
   - `DB_PASSWORD`: `<your-db-password>`
   - `CORS_ALLOWED_ORIGINS`: `https://<your-vercel-app>.vercel.app`

### Frontend on Vercel
1. On [Vercel](https://vercel.com), import this GitHub repository.
2. Set **Root Directory** to `frontend` (Framework Preset: `Vite`).
3. Add environment variable:
   - `VITE_API_BASE_URL`: `https://<your-render-service>.onrender.com`
4. Deploy!
