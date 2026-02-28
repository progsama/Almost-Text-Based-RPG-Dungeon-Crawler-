# L01 RPG

A browser-based RPG with user accounts, dungeon gameplay, inventory, shop, and leaderboard.

# Game Images

### Registration
![Registration Page](Images/Registration.png)

### Lobby
![Home Page](Images/HomePage.png)
![Inventory Page](Images/Inventory.png)
![Leaderboard Page](Images/Leaderboard.png)
![Shop Page](Images/Shop.png)
![Profile Stats Page](Images/ProfileStats.png)

### Game
![Map](Images/Map.png)
![Fight](Images/Fight.png)
![Chest](Images/Chest.png)
![Death](Images/Death.png)
![Portal](Images/Portal.png)

---

## Tech stack

### Frontend
- **Vue 3** – UI framework  
- **Vue Router** – Routing  
- **Pinia** – State (auth, game)  
- **Vite** – Build and dev server  
- **Axios** – HTTP client  
- **VueUse** – Composition utilities  

### Backend
- **Node.js** – Runtime  
- **Express** – API server  
- **PostgreSQL** – Database (via `pg`)  
- **JWT** – Auth (jsonwebtoken)  
- **bcryptjs** – Password hashing  
- **CORS** – Cross-origin requests  

### Database
- **PostgreSQL 15** – Schema in `database_schema.sql` (users, gear, player stats, leaderboard, etc.)

---

## How to start the project

### Option 1: Docker (recommended)

Everything (database, backend, frontend) runs in containers.

**Requirements:** Docker and Docker Compose.

1. **Start all services**
   ```bash
   docker compose up --build
   ```
   First run will build the backend and frontend images and start PostgreSQL. The schema is applied automatically from `database_schema.sql`.

2. **Open the app**
   - Frontend: http://localhost:5173  
   - Backend API: http://localhost:3000  

3. **Optional environment variables** (create a `.env` in the project root if needed):
   - `DB_NAME` (default: `rpg_db`)
   - `DB_USER` (default: `rpg_user`)
   - `DB_PASSWORD` (default: `1234`)
   - `DB_PORT` (default: `5433` – host port for PostgreSQL)
   - `BACKEND_PORT` (default: `3000`)
   - `FRONTEND_PORT` (default: `5173`)
   - `JWT_SECRET` (default: `dev-secret-change-in-production`)

4. **Stop**
   ```bash
   docker compose down
   ```

---

### Option 2: Run locally (no Docker)

**Requirements:** Node.js, npm, PostgreSQL 15.

1. **Database**
   - Create a database and user (e.g. `rpg_db` / `rpg_user`).
   - Apply the schema:
     ```bash
     psql -d rpg_db -U rpg_user -f database_schema.sql
     ```

2. **Backend**
   ```bash
   cd server
   npm install
   ```
   Create `server/.env` with your DB and JWT settings, for example:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=rpg_db
   DB_USER=rpg_user
   DB_PASSWORD=your_password
   JWT_SECRET=your-secret
   PORT=3000
   FRONTEND_URL=http://localhost:5173
   ```
   Then:
   ```bash
   npm run dev
   ```

3. **Frontend**
   In the project root:
   ```bash
   npm install
   npm run dev
   ```
   Ensure the frontend is configured to use the backend URL (e.g. `VITE_API_URL=http://localhost:3000/api` in `.env` or `vite.config.js`).

4. Open http://localhost:5173 in the browser.

---

## Scripts (from project root)

| Command | Description |
|--------|-------------|
| `npm run dev` | Start frontend dev server (Vite) |
| `npm run dev:backend` | Start backend dev server |
| `npm run dev:all` | Start frontend and backend (requires `concurrently`) |
| `npm run build` | Build frontend for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
