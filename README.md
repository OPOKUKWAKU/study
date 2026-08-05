# StudyTrack

A habit & study session tracker with analytics, built for students.

## Tech Stack

| Layer          | Technology                          |
|----------------|-------------------------------------|
| Frontend       | React 19, Vite, Tailwind CSS, Recharts |
| Backend        | Node.js, Express.js (REST API)      |
| Database       | MongoDB (Mongoose ODM)              |
| Authentication | JWT + bcrypt                        |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- A MongoDB database — either a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster or a local MongoDB instance

### 1. Clone the repository

```bash
git clone https://github.com/ken0Ag/studytrack.git
cd studytrack
git checkout backend
```

### 2. Install dependencies

You need to install dependencies in **both** the project root (frontend) and the `server/` directory (backend):

```bash
# Frontend dependencies
npm install

# Backend dependencies
cd server
npm install
cd ..
```

### 3. Configure environment variables

The backend requires a `.env` file that is **not** included in the repo (it contains secrets).

Copy the example file and fill in your values:

```bash
cd server
cp .env.example .env
```

Then open `server/.env` and update the values:

```env
# Paste your MongoDB connection string here
# For Atlas: mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/studytrack
# For local: mongodb://localhost:27017/studytrack
MONGO_URI=your_mongodb_connection_string_here

# Any random string — used to sign authentication tokens
JWT_SECRET=pick_any_long_random_string_here

# Port for the backend server (default 5000)
PORT=5000
```

> **Important:** If you're using MongoDB Atlas, make sure your IP address is whitelisted under **Network Access** in the Atlas dashboard (or set it to `0.0.0.0/0` for development).

### 4. Run the application

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```
You should see:
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
npm run dev
```
Then open [http://localhost:5173](http://localhost:5173) in your browser.

### 5. Use the app

1. Click **Register** to create a new account
2. Create habits on the **Habits** page
3. Log study sessions on the **Sessions** page (manual entry or built-in timer)
4. View your streaks and charts on the **Dashboard** and **Analytics** pages

## Project Structure

```
studytrack/
├── src/                    # React frontend
│   ├── components/         # Layout, StatCard, ProtectedRoute
│   ├── context/            # AuthContext (JWT), DataContext (API calls)
│   ├── pages/              # Login, Dashboard, Habits, Sessions, Analytics
│   └── lib/                # Streak calculations, course list, mock data
├── server/                 # Express backend
│   ├── models/             # Mongoose schemas (User, Habit, Session)
│   ├── middleware/         # JWT auth middleware
│   ├── routes/             # API route handlers
│   ├── index.js            # Server entry point
│   ├── .env.example        # Environment variable template
│   └── package.json        # Backend dependencies
├── package.json            # Frontend dependencies
└── vite.config.js          # Vite config with API proxy
```

## API Endpoints

| Method   | Route                | Description                        | Auth |
|----------|----------------------|------------------------------------|------|
| `POST`   | `/api/auth/register` | Create a new account               | No   |
| `POST`   | `/api/auth/login`    | Log in and receive JWT             | No   |
| `GET`    | `/api/users/me`      | Get current user profile           | Yes  |
| `PATCH`  | `/api/users/me`      | Update weekly goal                 | Yes  |
| `GET`    | `/api/habits`        | List all habits                    | Yes  |
| `POST`   | `/api/habits`        | Create a habit                     | Yes  |
| `PUT`    | `/api/habits/:id`    | Update a habit                     | Yes  |
| `DELETE` | `/api/habits/:id`    | Delete a habit (cascades sessions) | Yes  |
| `GET`    | `/api/sessions`      | List sessions (filterable)         | Yes  |
| `POST`   | `/api/sessions`      | Log a study session                | Yes  |
| `PUT`    | `/api/sessions/:id`  | Update a session                   | Yes  |
| `DELETE` | `/api/sessions/:id`  | Delete a session                   | Yes  |

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `ECONNREFUSED` on server start | Your `MONGO_URI` in `server/.env` is wrong or MongoDB isn't running. Double-check the connection string. |
| `'vite' is not recognized` | You forgot to run `npm install` in the project root directory. |
| Blank white screen | Check the browser console (F12) for errors. Make sure the backend server is running. |
| `401 Unauthorized` errors | Your JWT token expired. Log out and log back in. |
| `Cannot find module` errors | Run `npm install` in both the root and `server/` directories. |
