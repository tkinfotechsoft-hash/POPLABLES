# POPLABELS — Product Catalogue & WhatsApp Commerce Platform

A luxury fashion editorial catalogue and WhatsApp-first ordering platform for **POPLABELS** (Men's & Women's clothing), built with **Next.js App Router**, **Tailwind CSS**, **Django REST Framework**, **PostgreSQL**, and **Cloudinary**.

---

## Architecture

- **`frontend/`**: Next.js App Router (TypeScript, Tailwind CSS, Lucide icons)
  - Customer storefront (`/`, `/men`, `/women`, `/category/[slug]`, `/products/[slug]`, `/new-arrivals`, `/offers`, `/search`, `/about`, `/contact`)
  - Protected Admin Studio (`/admin`, `/admin/login`, `/admin/products`, `/admin/categories`, `/admin/banners`, `/admin/offers`, `/admin/settings`)
- **`backend/`**: Python 3.12, Django 5.1, Django REST Framework, SimpleJWT, PostgreSQL (`psycopg`), Cloudinary SDK

---

## Local Development

### 1. Backend (Django + PostgreSQL)

```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL and Cloudinary credentials
.venv\Scripts\python.exe manage.py migrate
.venv\Scripts\python.exe manage.py createsuperuser
.venv\Scripts\python.exe manage.py runserver 8000
```

### 2. Frontend (Next.js)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Visit:
- Storefront: `http://localhost:3000`
- Admin Studio: `http://localhost:3000/admin/login`

---

## REST API Reference

### Public Endpoints
- `GET /api/v1/products/` — Published products (supports `search`, `gender`, `category`, `is_featured`, `is_new_arrival`, `is_trending`, `is_bestseller`, `on_offer`, `in_stock`, `min_price`, `max_price`, pagination)
- `GET /api/v1/products/{slug}/` — Published product detail
- `GET /api/v1/categories/` — Active categories (`?gender=men|women`)
- `GET /api/v1/banners/` — Visible homepage banners
- `GET /api/v1/offers/` — Active offers within date range
- `GET /api/v1/settings/` — Public store settings & WhatsApp number

### Admin Endpoints (JWT Bearer Token + `IsAdminUser`)
- `POST /api/v1/admin/auth/login/` — Obtain JWT access & refresh tokens
- `POST /api/v1/admin/auth/refresh/` — Refresh access token
- `GET /api/v1/admin/dashboard/` — Store & catalog metrics
- `GET/POST /api/v1/admin/products/` & `GET/PUT/PATCH/DELETE /api/v1/admin/products/{id}/`
- `POST /api/v1/admin/media/upload/` & `POST /api/v1/admin/media/delete/` — Cloudinary uploads
- `GET/POST /api/v1/admin/categories/` & `PUT/PATCH/DELETE /api/v1/admin/categories/{id}/`
- `GET/POST /api/v1/admin/banners/` & `PUT/PATCH/DELETE /api/v1/admin/banners/{id}/`
- `GET/POST /api/v1/admin/offers/` & `PUT/PATCH/DELETE /api/v1/admin/offers/{id}/`
- `GET/PUT /api/v1/admin/settings/`

---

## Deployment Guide

1. **Cloudinary**: Create an account and copy `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
2. **Render (Backend + PostgreSQL)**:
   - Connect your GitHub repository to Render using `render.yaml` (Blueprint).
   - Set `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` to your Vercel domain.
   - Run `python manage.py createsuperuser` in Render Shell to create your admin account.
3. **Vercel (Frontend)**:
   - Import the repository in Vercel with Root Directory set to `frontend`.
   - Set `NEXT_PUBLIC_API_URL` to your Render API URL and `NEXT_PUBLIC_SITE_URL` to your Vercel URL.
