# Document Overload — KMRL Automated Document Management Solution

Final Year Project (PS-079) — AI-based document management solution for Kochi Metro Rail Limited (KMRL).

**Team:** Harsh Anand, Ajay Jangid, Divyansh Malviya
**Institute:** Poornima Institute of Engineering & Technology (PIET), Jaipur — Batch 2023–2027

## Problem Statement
KMRL handles a large volume of engineering, safety, compliance, and administrative documents daily. Manual handling leads to delays, version conflicts, and difficulty in retrieval. This project automates document ingestion, classification, storage, retrieval, and role-based access using AI (LLM-based summarization/classification via Groq).

## Tech Stack

### Backend (Owner: Harsh Anand)
- Node.js + Express + TypeScript
- MongoDB (Mongoose)
- JWT Authentication + Role-Based Access Control (RBAC)
- Groq LLM integration (document summarization / classification)
- Swagger / OpenAPI documentation

### Frontend
- React + TypeScript + Vite
- Bootstrap for styling
- Axios for API calls

## Project Structure
```
DocumentOverload-KMRL/
├── backend/     → REST API, auth, document processing, DB models
├── frontend/    → React dashboard for document upload, search, management
└── README.md
```

## Getting Started

### Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in your values
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Modules (High Level)
- Auth Module (JWT, RBAC — Admin / Staff / Viewer roles)
- Document Upload & Storage Module
- AI Classification/Summarization Module (Groq)
- Search & Retrieval Module
- Audit Log / Activity Tracking Module
