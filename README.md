# Smart Krishi Advisor

A full-stack starter for a farmer-friendly crop dashboard.

## Stack
- Frontend: React + Vite
- API: Node.js + Express
- AI service: Python + Flask (TensorFlow/Keras model integration point)
- Database: MongoDB (optional; app works in local demo mode without it)

## Requirements
- Node.js 18+
- Python 3.10+
- Git
- MongoDB connection string (optional for local demo)

## Run locally

### 1. AI service
```bash
cd ai-service
python -m venv venv
# Windows:
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
AI service runs at http://localhost:5001. Without a trained `model/plant_disease_model.keras`, it returns a clearly labelled demo prediction. Do not use demo predictions for real farming decisions.

### 2. Backend
Open another terminal:
```bash
cd backend
copy .env.example .env
npm install
npm run dev
```
Backend runs at http://localhost:5000.

### 3. Frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL shown by Vite (usually http://localhost:5173).

## Environment
Copy `backend/.env.example` to `backend/.env`. `MONGODB_URI` is optional.
For deployment, set `AI_SERVICE_URL` to your deployed Flask service URL and `FRONTEND_ORIGIN` to your deployed frontend URL.

## Important AI note
The project includes the complete upload/API integration and a Flask inference adapter. A real disease classifier requires a trained model and its matching class-label order. Place your model at:
`ai-service/model/plant_disease_model.keras`
and set `MODEL_PATH` if using another path. The demo fallback is for UI/API testing only, not agronomic advice.

## GitHub
Create a public repository named `Smart-Krishi-Advisor`, then from this folder:
```bash
git init
git add .
git commit -m "Initial Smart Krishi Advisor application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/Smart-Krishi-Advisor.git
git push -u origin main
```
