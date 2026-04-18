# 🐇 Project Rabbit — Student Project Marketplace

A full-stack Node.js + EJS + MySQL marketplace where students can browse, buy, and download projects. Includes Razorpay payment, user auth, and a full admin panel.

---

## ⚡ Quick Setup (Local)

### 1. Install dependencies
```bash
npm install
```

### 2. Setup Database
```bash
mysql -u root -p < database.sql
```

### 3. Configure environment
```bash
cp .env.example .env
# Edit .env with your DB credentials and Razorpay keys
```

### 4. Run
```bash
npm start
# or for auto-reload:
npm run dev
```

Visit: `http://localhost:3000`  
Admin: `http://localhost:3000/admin/login`  
Default admin login: **admin / admin123** ← Change immediately!

---

## 🔑 Razorpay Setup

1. Sign up at [dashboard.razorpay.com](https://dashboard.razorpay.com)
2. Go to Settings → API Keys → Generate Test Key
3. Copy `Key ID` and `Key Secret` into `.env`
4. Switch to Live keys when going to production

---

## 📁 Project Structure

```
ProjectRabbit/
├── index.js              ← Main server (fixed, no duplicates)
├── connection.js         ← MySQL connection (env-based)
├── database.sql          ← Complete schema (run once)
├── .env.example          ← Copy to .env
├── middleware/
│   └── adminAuth.js      ← Protects all /admin routes
├── routes/
│   ├── auth_routes.js    ← Login, signup, logout (user + admin)
│   ├── user_routes.js    ← Public project pages
│   ├── admin_routes.js   ← Full admin CRUD (protected)
│   └── payment_routes.js ← Razorpay create/verify/download
├── views/
│   ├── user/             ← User-facing EJS pages
│   └── admin/            ← Admin panel EJS pages
└── public/
    └── uploads/          ← Project images and ZIPs
```

---

## ✅ Features

| Feature | Status |
|---|---|
| User signup / login / logout | ✅ |
| Bcrypt password hashing | ✅ |
| Admin login (protected panel) | ✅ |
| Admin dashboard with stats | ✅ |
| Admin: manage all project types | ✅ |
| Admin: view/delete users | ✅ |
| Admin: view all orders | ✅ |
| Admin: change password | ✅ |
| Razorpay payment integration | ✅ |
| Signature verification | ✅ |
| Download only after payment | ✅ |
| User order history | ✅ |
| All 14 project categories | ✅ |
| Contact form / comments | ✅ |
| Roadmaps management | ✅ |
| Custom project requests | ✅ |

---

## 🚀 Deploy to Railway / Render

1. Push to GitHub (make sure `.env` is in `.gitignore`)
2. Create a new app on [railway.app](https://railway.app) or [render.com](https://render.com)
3. Add MySQL plugin (Railway) or use PlanetScale/Clever Cloud
4. Set environment variables from `.env.example`
5. Start command: `node index.js`

---

## ⚠️ Security Notes

- Change admin password immediately after first login
- Never commit `.env` to GitHub
- Use Razorpay **Live** keys only in production
- File uploads are stored in `public/uploads/` — back this up
