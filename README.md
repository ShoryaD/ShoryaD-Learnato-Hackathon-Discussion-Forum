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
