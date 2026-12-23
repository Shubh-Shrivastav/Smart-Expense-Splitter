# 💰 Smart Expense Splitter

Upload a bill image, extract the total amount with OCR, and split it equally among friends.

---

## 🗂️ Project Structure

```
Smart_Expense_Splitter/
├── client/          # React (Vite) frontend
├── server/          # Node.js + Express backend
└── package.json     # Root — concurrently scripts
```

---

## ⚙️ Setup

### 1. Clone / Open the project

```bash
cd c:\Smart_Expense_Splitter
```

### 2. Configure MongoDB

Edit `server/.env` and replace the placeholder with your **MongoDB Atlas** connection string:

```env
MONGODB_URI=mongodb+srv://youruser:yourpass@cluster.mongodb.net/expense_splitter
PORT=5000
CLIENT_URL=http://localhost:5173
```

> 💡 If you skip this step, the app still works — OCR and splitting will function, but results won't persist to a database.

### 3. Install all dependencies

```bash
npm run install:all
```

This installs root, server, and client dependencies in one command.

---

## ▶️ Running the App

### Development (both servers together)

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend:  http://localhost:5000

### Running separately

```bash
# Terminal 1 — backend
cd server && npm run dev

# Terminal 2 — frontend
cd client && npm run dev
```

---

## 🔗 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| `POST` | `/api/bill/upload` | Upload image, run OCR, return split result |
| `POST` | `/api/bill/split` | Recalculate split for existing amount |
| `GET`  | `/api/bill/history` | Get last 10 saved bill records |
| `GET`  | `/api/health` | Server health check |

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Plain CSS (glassmorphism dark theme) |
| Backend | Node.js + Express |
| OCR | Tesseract.js v5 |
| Database | MongoDB Atlas + Mongoose |
| Dev | concurrently + nodemon |
