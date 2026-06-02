# 📝 Quillr — Full-Stack Blog Platform

A production-grade blogging platform built with React, Node.js/Express, and MySQL. Features JWT authentication, rich post management, comments, admin panel, and more.

---

## ✨ Features

### User Features
- Register, login, logout with JWT + refresh tokens
- Update profile, change password, delete account
- Upload avatar image

### Blog Features
- Create, edit, delete posts (draft/published)
- Cover image upload
- Categories & tags
- Full-text search
- Pagination & filtering

### Comment System
- Add, edit, delete own comments
- Paginated comment threads

### Admin Features
- Dashboard statistics (users, posts, comments)
- Manage all users and posts
- Delete any user or post

---

## 🗂 Project Structure

```
blog-platform/
├── backend/
│   ├── config/
│   │   ├── db.js               # MySQL pool connection
│   │   └── initDb.js           # Schema init + seeding
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── postController.js
│   │   ├── commentController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── auth.js             # JWT authenticate / authorize
│   │   ├── errorHandler.js
│   │   ├── upload.js           # Multer image upload
│   │   └── validate.js
│   ├── models/                 # (schema via initDb.js)
│   ├── routes/
│   │   ├── auth.js
│   │   ├── posts.js
│   │   ├── comments.js
│   │   └── users.js
│   ├── utils/
│   │   ├── jwt.js
│   │   ├── response.js
│   │   └── slug.js
│   ├── validators/
│   │   ├── authValidators.js
│   │   ├── postValidators.js
│   │   └── commentValidators.js
│   ├── uploads/                # Uploaded images (git-ignored)
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── blog/
│   │   │   │   ├── PostCard.js
│   │   │   │   └── PostForm.js
│   │   │   ├── comments/
│   │   │   │   └── CommentSection.js
│   │   │   ├── common/
│   │   │   │   └── index.js    # Spinner, Pagination, Modal, etc.
│   │   │   └── layout/
│   │   │       ├── Navbar.js
│   │   │       └── Footer.js
│   │   ├── contexts/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── HomePage.js
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── DashboardPage.js
│   │   │   ├── CreatePostPage.js
│   │   │   ├── EditPostPage.js
│   │   │   ├── PostDetailPage.js
│   │   │   ├── ProfilePage.js
│   │   │   ├── MyPostsPage.js
│   │   │   ├── AdminPage.js
│   │   │   └── NotFoundPage.js
│   │   ├── services/
│   │   │   └── api.js          # Axios instance + all service calls
│   │   ├── App.js
│   │   └── index.js
│   ├── tailwind.config.js
│   ├── package.json
│   └── .env.example
│
├── schema.sql                  # Full MySQL schema
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8+
- npm or yarn

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/blog-platform.git
cd blog-platform

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

**Backend** — copy `.env.example` to `.env`:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=blog_platform

JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your_super_secret_refresh_key
JWT_REFRESH_EXPIRES_IN=7d

CLIENT_URL=http://localhost:3000
```

**Frontend** — copy `.env.example` to `.env`:

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_UPLOADS_URL=http://localhost:5000
```

### 3. Set Up Database

**Option A: Run the init script (recommended)**
```bash
cd backend
node config/initDb.js
```

**Option B: Import the SQL schema manually**
```bash
mysql -u root -p < schema.sql
```

This creates all tables, seeds 8 default categories, and creates an admin user:
- **Email:** `admin@blogplatform.com`
- **Password:** `Admin@123`

### 4. Start the Servers

```bash
# Backend (from /backend)
npm run dev       # development with nodemon
npm start         # production

# Frontend (from /frontend)
npm start         # development server
npm run build     # production build
```

Visit **http://localhost:3000** in your browser.

---

## 📡 API Reference

### Base URL
```
http://localhost:5000/api
```

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register new user | — |
| POST | `/auth/login` | Login | — |
| POST | `/auth/logout` | Logout | — |
| POST | `/auth/refresh-token` | Refresh access token | — |
| GET | `/auth/me` | Get current user | ✅ |
| PUT | `/auth/profile` | Update profile | ✅ |
| PUT | `/auth/change-password` | Change password | ✅ |

### Posts

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/posts` | List published posts (paginated) | — |
| GET | `/posts/:id` | Get post by ID or slug | — |
| POST | `/posts` | Create post | ✅ |
| PUT | `/posts/:id` | Update post | ✅ |
| DELETE | `/posts/:id` | Delete post | ✅ |
| GET | `/posts/search?q=term` | Search posts | — |
| GET | `/posts/categories` | List categories | — |
| GET | `/posts/my-posts` | Get own posts | ✅ |

### Comments

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/comments?post_id=1` | Get post comments | — |
| POST | `/comments` | Add comment | ✅ |
| PUT | `/comments/:id` | Update comment | ✅ |
| DELETE | `/comments/:id` | Delete comment | ✅ |

### Users

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/users` | List all users | 🔐 Admin |
| GET | `/users/:id` | Get user profile | — |
| DELETE | `/users/me` | Delete own account | ✅ |
| DELETE | `/users/:id` | Delete user | 🔐 Admin |
| GET | `/users/dashboard-stats` | Dashboard stats | 🔐 Admin |

### Request / Response Format

```json
// Success
{ "success": true, "message": "...", "data": { ... } }

// Paginated
{ "success": true, "data": [...], "pagination": { "total": 42, "page": 1, "limit": 10, "totalPages": 5 } }

// Error
{ "success": false, "message": "...", "errors": [...] }
```

---

## 🔒 Security

- **JWT Access Tokens** (15 min) + **Refresh Tokens** (7 days)
- **bcrypt** password hashing (cost factor 12)
- **Helmet** HTTP security headers
- **Rate limiting** — 200 req/15 min global, 20 req/15 min for auth
- **CORS** restricted to `CLIENT_URL`
- **XSS sanitization** on user-generated content
- **Input validation** via express-validator (frontend + backend)
- **SQL injection protection** via parameterized queries (mysql2)
- **Multer** file upload validation (type + size)

---

## 🌐 Deployment

### Backend → Render

1. Push to GitHub
2. Create a new **Web Service** on [Render](https://render.com)
3. Set **Build Command:** `npm install`
4. Set **Start Command:** `node server.js`
5. Add all environment variables from `.env.example`
6. Provision a MySQL database (PlanetScale, Railway, or Render's MySQL)

### Frontend → Vercel

1. Push to GitHub
2. Import project on [Vercel](https://vercel.com)
3. Set **Framework Preset:** Create React App
4. Add environment variables:
   ```
   REACT_APP_API_URL=https://your-backend.onrender.com/api
   REACT_APP_UPLOADS_URL=https://your-backend.onrender.com
   ```
5. Deploy

### Production Checklist

- [ ] Change all secrets in `.env` to strong random values
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS
- [ ] Set `CLIENT_URL` to your frontend domain
- [ ] Run `node config/initDb.js` on the production DB
- [ ] Configure a CDN or cloud storage (S3) for uploaded images

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Tailwind CSS, React Hook Form, React Toastify, Axios |
| Backend | Node.js, Express.js |
| Database | MySQL 8 |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Security | Helmet, CORS, express-rate-limit, xss |
| Upload | Multer |
| Validation | express-validator |

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit: `git commit -m 'Add my feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.
