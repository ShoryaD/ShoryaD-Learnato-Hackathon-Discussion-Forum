# 🧠 Learnato Discussion Forum — Hackathon Submission

> **Theme:** Empower learning through conversation.  
> A real-time discussion forum microservice designed for the Learnato ecosystem, where learners and instructors can post questions, reply, upvote, and collaborate — built as a modular service ready to integrate into a larger learning platform.

---

## 🚀 Live Demo

| Service | Link |
|----------|------|
| 🖥️ **Frontend (Vercel)** | [https://learnato-discussion-forum-rouge.vercel.app](https://learnato-discussion-forum-rouge.vercel.app) |
| ⚙️ **Backend (Render)** | [https://learnato-forum-api.onrender.com](https://learnato-forum-api.onrender.com) |

---

## 🧩 Tech Stack

**Frontend**
- React.js (Vite)
- Tailwind CSS
- Axios
- Socket.IO Client

**Backend**
- Node.js + Express
- Socket.IO (real-time updates)
- MongoDB + Mongoose
- Passport.js (Google & GitHub OAuth)
- Express Session
- CORS, Morgan, Dotenv

**DevOps**
- Docker & Docker Compose
- Vercel (Frontend hosting)
- Render (Backend + Database hosting)

---

## 🧠 Features

✅ **Authentication**
- Login via Google or GitHub (OAuth)
- Guest login with Name/Email  
- Session persistence (Render ↔ Vercel cookie fix)

✅ **Forum System**
- Post creation, replies, and upvotes  
- Real-time post updates via WebSockets  
- AI-generated suggestions (AI microservice integration ready)

✅ **Architecture**
- Microservice-ready backend
- RESTful APIs + WebSocket layer  
- Clean modular structure for Learnato ecosystem integration  

---

## ⚙️ Setup Instructions

### 1️⃣ Clone Repository
```bash
git clone https://github.com/your-username/Learnato-Discussion-Forum.git
cd Learnato-Discussion-Forum

### Backend Setup
cd backend
npm install

### backend/.env

NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/learnato_forum
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GITHUB_CLIENT_ID=your_github_client_id_here
GITHUB_CLIENT_SECRET=your_github_client_secret_here
SESSION_SECRET=some_random_secure_secret
FRONTEND_URL=http://localhost:5173

### Frontend Setup

cd ../frontend
npm install

### frontend/.env

VITE_API_BASE=http://localhost:5000

### Run via Docker

docker compose up --build
