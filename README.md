# Backend Deployment Lab

**Develop. Deploy. Test. Monitor.**

An interactive full-stack educational platform built for a university Value Added Course seminar on **Backend Deployment and API Development**. It demonstrates REST API development, MongoDB Atlas persistence, CRUD operations, server health monitoring, Postman testing, and cloud deployment on Render.

---

## Project Structure

```text
backend-deployment-lab/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB Atlas connection & state tracking
│   ├── controllers/
│   │   └── studentController.js  # Async CRUD & seed handlers
│   ├── middleware/
│   │   └── errorHandler.js       # Centralized 404, JSON, Cast, & Duplicate error handling
│   ├── models/
│   │   └── Student.js            # Mongoose Student schema & validation
│   ├── routes/
│   │   ├── healthRoutes.js       # GET /api/health
│   │   └── studentRoutes.js      # /api/students CRUD + /seed
│   ├── seed/
│   │   └── seedStudents.js       # Sample seminar dataset
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApiPlayground/    # Postman-style live HTTP tester
│   │   │   ├── DemoMode/         # 8-step guided seminar walkthrough
│   │   │   ├── DeploymentInfo/   # Architecture diagram & Render setup
│   │   │   ├── Navbar/
│   │   │   ├── OverviewDashboard/
│   │   │   ├── ServerMonitoring/
│   │   │   ├── Sidebar/
│   │   │   └── StudentManagement/
│   │   ├── services/
│   │   │   └── apiClient.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── postman/
│   ├── Backend-Deployment-Lab.postman_collection.json
│   └── Backend-Deployment-Lab.postman_environment.json
├── render.yaml
└── README.md
```

---

## 1. Prerequisites

- **Node.js** v18+ (tested on Node v24)
- **MongoDB Atlas** account and cluster connection string (`MONGODB_URI`)
- **Git & GitHub** account
- **Render** account (for cloud deployment)
- **Postman** desktop or web client (for external API testing)

---

## 2. Local Setup & Running

### Step 1: Configure Backend Environment

```bash
cd backend-deployment-lab/backend
cp .env.example .env
```

Edit `backend/.env` with your MongoDB Atlas URI:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/backend_deployment_lab?retryWrites=true&w=majority
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Install dependencies and start the backend:

```bash
npm install
npm start
```

Optional — seed sample students via CLI (or use the **Seed Sample Data** button in the UI):

```bash
npm run seed
```

### Step 2: Configure & Start Frontend

Open a second terminal:

```bash
cd backend-deployment-lab/frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 3. API Endpoints Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns server status, database status, environment, uptime |
| `GET` | `/api/students` | List all students (supports `?search=query`) |
| `GET` | `/api/students/:id` | Retrieve a single student by MongoDB `_id` |
| `POST` | `/api/students` | Create a new student (prevents duplicate email/ID) |
| `PUT` | `/api/students/:id` | Replace all fields of an existing student |
| `PATCH` | `/api/students/:id` | Partially update specific fields of a student |
| `DELETE` | `/api/students/:id` | Delete a student record |
| `POST` | `/api/students/seed` | Insert 5 sample students if not already present |

---

## 4. Postman Integration

1. Open **Postman**.
2. Click **Import** and select:
   - `postman/Backend-Deployment-Lab.postman_collection.json`
   - `postman/Backend-Deployment-Lab.postman_environment.json`
3. Select the **Backend Deployment Lab - Local & Render** environment in the top-right dropdown.
4. Keep `baseUrl` set to `http://localhost:5000` for local testing, or change it to your Render URL (`https://your-service.onrender.com`) after deploying.
5. Run requests in **Health Check**, **Student Management**, and **API Error Testing** — each includes automated Postman test assertions.

---

## 5. Deploying to Render (Step-by-Step)

### A. Push to GitHub

1. Initialize Git inside `backend-deployment-lab` (if not already a repo):
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Backend Deployment Lab"
   ```
2. Create a new GitHub repository and push your code (`git remote add origin ... && git push -u origin main`).
3. Verify `.env` is **not** committed (covered by `.gitignore`).

### B. Deploy Backend as a Render Web Service

1. In the **Render Dashboard**, click **New +** -> **Web Service**.
2. Connect your GitHub repository.
3. Configure settings:
   - **Name:** `backend-deployment-lab-api`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add **Environment Variables**:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `NODE_ENV`: `production`
   - `CLIENT_URL`: Your frontend URL (e.g. `https://backend-deployment-lab-frontend.onrender.com` — update after Step C)
5. Click **Create Web Service** and wait for the deploy to go live.
6. Test `https://<your-backend>.onrender.com/api/health` in your browser or Demonstration Mode Step 8.

### C. Deploy Frontend as a Render Static Site

1. In **Render Dashboard**, click **New +** -> **Static Site**.
2. Connect the same GitHub repository.
3. Configure settings:
   - **Name:** `backend-deployment-lab-frontend`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
4. Add **Environment Variable**:
   - `VITE_API_BASE_URL`: `https://<your-backend>.onrender.com`
5. Click **Create Static Site**.
6. Go back to your Backend Web Service on Render and update `CLIENT_URL` to match your new Static Site URL (`https://<your-frontend>.onrender.com`), then redeploy/restart the backend so CORS allows the frontend origin.

---

## 6. Troubleshooting

- **Backend shows "Database unavailable" or `503` on Student routes:**
  - Verify `MONGODB_URI` in `backend/.env` (or Render Environment Variables) is valid and contains the correct database password.
  - In **MongoDB Atlas -> Network Access**, allow `0.0.0.0/0` (required for Render's dynamic IPs).
- **CORS error in browser console:**
  - Ensure `CLIENT_URL` in the backend matches the exact origin of the frontend (without a trailing slash), e.g., `http://localhost:5173` locally or `https://your-site.onrender.com` in production.
- **Render free tier cold start:**
  - Free Render Web Services spin down after inactivity; the first request after sleep may take 30–50 seconds.
- **Frontend cannot connect to backend:**
  - Check the active Backend Base URL in the top navbar or **Deployment Info** tab and ensure it points to the running server.
