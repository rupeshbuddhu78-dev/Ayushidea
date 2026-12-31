# Bike rental website

A bike rental website with an admin panel. React, Vite, Tailwind CSS and Framer Motion in front; Node.js, Express and MongoDB behind. One server delivers both.

## What it does

- **Customers:** bike collection on the homepage, search, filters and sorting, bike pages with photos, specifications and a calendar of free days, rent worked out by day, week and month, customer accounts (sign up, log in), booking requests with a booking ID, all own bookings with their status, one page with all rules and policies, contact form, call and WhatsApp buttons, 12 policy pages.
- **Admin (`/admin/login`):** dashboard, bikes with photo upload, bookings, customers, enquiries, website settings and policies.
- Two confirmed bookings can never hold the same bike on the same day. The return day counts as taken.
- No online payment. Customers pay when they collect the bike.

## Run it on your computer

You need Node.js 20 or newer and a MongoDB database.

```bash
npm install
cp .env.example .env   # fill in MONGODB_URI and JWT_SECRET
npm run build
npm start              # http://localhost:5000
```

While changing code, run `npm run dev:server` and `npm run dev` in two terminals and open http://localhost:5173.

## Settings

| Name | Needed | What it is |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB connection string. It may contain `YOUR_PASSWORD` |
| `MONGODB_PASSWORD` | no | Put in place of `YOUR_PASSWORD`, any character works |
| `DB_NAME` | no | Database name, `bikerental` if empty |
| `JWT_SECRET` | yes | Long random text that signs the admin login |
| `ADMIN_MOBILE`, `ADMIN_PASSWORD` | recommended | Admin login: 10-digit mobile number and password (password 8 to 72 characters). Forgot it? Change it here and deploy again |
| `SITE_URL` | optional | Public address for search engines when you use your own domain |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | for photo upload | From Cloudinary, Settings, API Keys |
| `CLIENT_ORIGIN` | no | Only if the frontend runs on another address |

Never put these values in the code or on GitHub.

## Put it online (Render and MongoDB Atlas)

1. In Atlas, create a database user with read and write access to `bikerental`, and allow Render's outbound addresses under Network Access.
2. In Render, create a Web Service from this repository, or a Blueprint, which reads `render.yaml`.
3. Build command `npm install && npm run build`, start command `npm start`, health check `/healthz`.
4. Add the settings above and deploy.
5. Log in at `/admin/login` with `ADMIN_MOBILE` and `ADMIN_PASSWORD`. Without these settings the first visitor of that page creates the admin account, so set them before the first deploy.

## First run

The database gets 12 demo bikes, the policy pages and starting texts. "Delete demo bikes" in the admin panel removes the demo bikes. Specifications and prices of demo bikes are examples. Read the policies and have them checked before you rely on them.

Demo photos come from Wikimedia Commons under Creative Commons licences. The name of each photographer and the licence is shown under the photo.

## API

| Path | Public | Admin |
|---|---|---|
| `/api/auth` | login, first setup | password, logout |
| `/api/bikes` | list, one bike | add, edit, delete, photos |
| `/api/account` | sign up, log in, own bookings, password | |
| `/api/bookings` | create (logged-in customers) | list, change status |
| `/api/users` | | customers, set a new password |
| `/api/enquiries` | send | list, mark, delete |
| `/api/settings`, `/api/policies` | read | change |
| `/api/dashboard` | | numbers and charts |
