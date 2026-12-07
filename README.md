# TaskFlow – Enterprise Task Tracker Application
Developed for **Vaultix Legal & Tech Pvt. Ltd.**

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, Axios, React Hot Toast
- **Backend:** Python FastAPI, SQLAlchemy ORM, Pydantic v2
- **Database:** PostgreSQL (with SQLite local fallback support)

---

## 1. Database Setup (PostgreSQL)
1. Ensure PostgreSQL is installed and running.
2. Create the database:
   ```sql
   CREATE DATABASE taskflow_db;
   ```

## 2. Backend Setup
```bash
cd backend
python -m venv venv
# Activate virtual environment:
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env with your PostgreSQL username/password
uvicorn app.main:app --reload --port 8000
```
API Swagger Documentation is automatically available at: `http://localhost:8000/docs`

## 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.
