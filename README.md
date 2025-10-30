# 🍸 Cocktail-App

Eine einfache Web-App zur Verwaltung von **Cocktail-Rezepten**, **Events** und einer automatisch generierten **Einkaufsliste**.

## 🚀 Projektstruktur
```
cocktail-app/
├── frontend/     # React-App (Vercel Deployment)
└── backend/      # Node.js + Express Server (Render Deployment)
```

## ⚙️ Funktionsübersicht
✅ Cocktails anlegen & Zutaten hinzufügen  
✅ Events anlegen & Cocktails hinzufügen  
✅ Einkaufsliste summiert Zutatenmengen über alle Events  
✅ Zutaten abhaken oder löschen  

## 🧩 Lokaler Start
### Backend
```bash
cd backend
npm install
npm start
```
### Frontend
```bash
cd frontend
npm install
npm start
```
Frontend: http://localhost:3000  
Backend: http://localhost:5000

## ☁️ Deployment

### 🔸 Backend (Render)
- Root Directory: backend  
- Build Command: npm install  
- Start Command: node server.js  
- Node Version >= 18  
- Environment (optional): DATA_DIR=/var/tmp

### 🔸 Frontend (Vercel)
- Root Directory: frontend  
- Environment Variable:
  - Name: REACT_APP_API_URL
  - Value: https://DEIN-BACKEND.onrender.com

## 📱 iPhone App
- Safari öffnen → Vercel-URL aufrufen  
- Teilen → Zum Home-Bildschirm hinzufügen  
- App funktioniert wie eine native Anwendung

## 📜 Lizenz
Privatnutzung erlaubt, Anpassung möglich.
