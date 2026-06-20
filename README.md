# HSM — History Sheeter Management

A secure, role-based digital record system for managing history sheeter
("HS") dossiers, criminal case data, attendance/location verification, and
face-recognition based identification.

The system has three independent services that run together:

| Service | Tech | Purpose |
|---|---|---|
| `backend/` | Node.js, Express, MongoDB | REST API, auth, file/image handling |
| `face-service/` | Python, FastAPI, InsightFace | Generates face embeddings for recognition |
| `frontend/` | React 19, Vite, Tailwind CSS v4 | Web UI |

---

## 1. Role hierarchy

Accounts are created top-down. Each role can only create the role directly
below it:

```
master        → creates Super Admins
super_admin   → creates Base Admins
base_admin    → creates Admins (and can add HS records)
admin         → creates Nigrahni/View Admins, manages HS dossiers
view_admin    → marks attendance / "nigrahni" only (read-only HS access)
master_admin  → read-only oversight account, sees everything
```

A freshly created account is unverified until it submits its profile via
the `/user-info/form` page (name, photo, contact info, address) — the app
will route a logged-in-but-unverified user there automatically.

---

## 2. Quick start (local development)

You'll need: **Node.js 18+**, **Python 3.10+**, and a **MongoDB** instance
(local or Atlas).

### 2.1 Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env: set MONGO_URI, JWT_SECRET, and your Cloudinary credentials
# (sign up free at https://cloudinary.com if you don't have one)
# WhatsApp status alerts are optional for local dev - leave WHATSAPP_TOKEN
# blank and the app will work normally, just without sending alerts.
# See WHATSAPP_TEMPLATE.md to set it up.

# create the first "master" and "master_admin" accounts
npm run seed
# (or set MASTER_PASSWORD / MASTER_ADMIN_PASSWORD env vars first to avoid
#  using the default placeholder passwords printed to the console)

npm run dev
# API now running on http://localhost:4003
```

### 2.2 Face recognition service

```bash
cd face-service
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env

uvicorn app.main:app --reload --port 4016
# Service now running on http://localhost:4007
# First start downloads the InsightFace "buffalo_l" model (~300MB) automatically.
```

### 2.3 Frontend

```bash
cd frontend
npm install
cp .env.example .env
# edit .env: set VITE_MAPPLS_KEY (get one free at https://www.mappls.com/api/)

npm run dev
# App now running on http://localhost:5173
```

Log in with the `master` username/password you set during seeding, then
create a Super Admin → Base Admin → Admin chain to start adding HS records.

---

## 3. Production deployment

### 3.1 Backend (Node/Express)

1. Set `NODE_ENV=production` and `COOKIE_SECURE=true` in `.env` — this makes
   the session cookie `Secure` and `SameSite=None`, which is required for
   HTTPS cross-origin cookies to work in modern browsers.
2. Set `FRONTEND_URL` to your deployed frontend's exact origin (no trailing
   slash) — CORS will reject requests from anywhere else.
3. Run behind a process manager:
   ```bash
   npm install --omit=dev
   npm run seed   # once, to bootstrap the master account
   pm2 start server.js --name hsm-api
   ```
4. Put a reverse proxy (Nginx/Caddy) in front for TLS termination.
5. The dossier PDF export uses Puppeteer, which bundles its own Chromium
   but still needs a handful of shared system libraries to launch on a
   minimal Linux server (common on Docker base images like `node:slim`).
   If PDF export fails after deployment, install Chromium's dependencies,
   e.g. on Debian/Ubuntu:
   ```bash
   apt-get install -y ca-certificates fonts-liberation libasound2 \
     libatk-bridge2.0-0 libatk1.0-0 libcups2 libdbus-1-3 libgbm1 \
     libgtk-3-0 libnspr4 libnss3 libxss1 libxtst6
   ```

### 3.2 Face service (FastAPI)

The included `gunicorn.conf.py` is production-ready:

```bash
pip install -r requirements.txt
gunicorn -c gunicorn.conf.py app.main:app
```

This binds to `127.0.0.1:4007` with 2 workers — keep it behind the same
reverse proxy/private network as the backend; it should never be exposed
directly to the internet, since the backend is the only intended caller.

### 3.3 Frontend (static build)

```bash
npm run build
# outputs to frontend/dist/ — deploy this folder to any static host
# (Nginx, Vercel, Netlify, S3+CloudFront, etc.)
```

Set `VITE_API_URL` to your backend's public `/api` URL before building —
Vite inlines env vars at build time, so this can't be changed after the
fact without rebuilding.

### 3.4 MongoDB

Any MongoDB 5+ instance works (self-hosted or Atlas). Make sure the
`MONGO_URI` user has read/write access to the database name in the
connection string.

### 3.5 Cloudinary

All photos (HS face images, dossier photos, document scans, attendance
selfies) are stored on Cloudinary, not on local disk — this means the
backend can be scaled horizontally or redeployed without losing uploaded
images. Get free-tier credentials at cloudinary.com and put them in the
backend `.env`.

---

## 4. Custody status & WhatsApp alerts

Every HS record has a custody status — **Bailed** (default) or **In
Prison**. Only the thana (`base_admin`) that created a given HS record can
change its status, from the HS detail page.

Each thana manages its own list of WhatsApp numbers from the **Notify
Numbers** tab in their sidebar (up to 20 numbers, international format
e.g. `+919876543210`). Whenever that thana toggles a status, every number
on their list gets a WhatsApp message with the HS number, name, new
status, thana, and timestamp — delivery to each number is independent, so
one failing/invalid number never blocks delivery to the rest.

This requires a Meta WhatsApp Business Cloud API setup and a pre-approved
message template — see **`WHATSAPP_TEMPLATE.md`** at the project root for
the exact template text to submit and the `.env` values to set once
approved. Without this configured, status changes still save normally;
they just won't send any WhatsApp messages.

## 5. What changed in this rebuild

**Latest pass:** fixed duplicate toast popups (several pages rendered
their own `<Toaster />` on top of the global one, causing every
notification — including login errors and account-creation confirmations
— to appear stacked/doubled), fixed a face-search camera modal whose
control buttons were absolutely positioned over the live video feed
(misaligned depending on webcam aspect ratio, most visible on large
screens), removed a leftover duplicate/dead copy of the face-search page
component, and replaced the mandatory 5-angle HS photo capture with a
single photo upload (matching backend embedding generation accordingly).
Added the custody status + WhatsApp alert feature described in section 4.

This codebase was audited end-to-end and rebuilt. Beyond the full UI
redesign (dark/light mode, Tailwind v4, lucide-react icons, react-hot-toast
notifications), the following functional bugs were fixed:

- **Session never survived a page refresh.** `AuthContext` held the logged
  in user only in memory and never re-checked the session cookie on load,
  so refreshing the page always bounced a valid session back to the login
  screen. Added a `GET /api/auth/me` endpoint and a proper bootstrap step.
- **Relative/co-accused/guarantor photos could attach to the wrong
  person.** Photos were uploaded as a flat list and matched to dossier
  entries purely by upload order — if any one entry in the list had no
  photo, every photo after it silently shifted onto the wrong person.
  Photos are now sent with an explicit index (`relativeImg_2`, etc.) and
  matched by that index on the backend.
- **Editing a dossier silently dropped new relative/co-accused/guarantor
  photos.** The edit form uploaded them, but the backend's update handler
  never read that part of the request. Wired up on both ends.
- **Several form submissions were broken by an incorrect
  `Content-Type: multipart/form-data` header.** Manually setting this
  header on an Axios `FormData` request strips the multipart boundary the
  browser would otherwise generate, making the server unable to parse the
  request. This affected HS creation, dossier editing, profile photo
  updates, user-info submission, and attendance marking — all fixed by
  removing the explicit header and letting the browser set it.
- **The profile-completion form's submit button didn't submit a form** —
  it was a `<div>`, not a `<form>`, calling `onClick` directly, so pressing
  Enter did nothing and the browser's built-in validation never engaged.
- **Live attendance map used a literal `YOUR_MAPPLS_KEY` placeholder**
  string instead of reading the real key from environment variables, so
  the map never loaded on the attendance-marking page.
- **The dossier PDF export endpoint had no authentication** — anyone with
  a valid HS number could download a full dossier PDF (address, relatives,
  vehicle info, criminal history) with no login required. Now requires a
  valid session like every other route.
- **Two account-creation/photo-change endpoints had no role check
  at all**, letting any authenticated role create Nigrahni accounts or
  change a person's registered face photo. Restricted to the intended
  roles.
- **Cloudinary credentials were hardcoded directly in source.** Moved to
  environment variables.
- **`requirements.txt` mixed a desktop OpenCV build with the headless one**
  and included a Windows-only package, which is a common cause of
  `libGL.so.1` import errors when deploying to a Linux server/container.
  Cleaned up to a Linux/Docker-safe, headless-only dependency set.
- **Face recognition was loading model components it never uses**
  (landmark + age/gender models) and running detection at a larger
  resolution than necessary for headshot-style photos, roughly doubling
  load time and per-request latency for no benefit. Trimmed to only the
  detection + recognition models.
- A blob-URL memory leak in the relative/co-accused photo previewer
  (a new object URL was created on every render and never released).
- Removed ~1,600 lines of duplicated page code (four nearly-identical
  "create + manage accounts" pages, two nearly-identical HS list pages, two
  nearly-identical HS detail pages) by extracting shared, parameterized
  components — reduces the chance of the same bug needing to be fixed four
  times in four different files.
- All "Venus"/"Venus360" branding, the bundled logo image, and the
  hardcoded Cloudinary secrets in source were removed. No logo ships with
  this codebase by design — add your own to `frontend/src/components/ui/BrandMark.jsx`
  whenever you're ready; until then, the system uses a face-scan icon mark.

---

## 6. Project structure

```
HSM/
├── backend/            Express API
│   ├── controllers/    Route handlers, one file per resource
│   ├── models/         Mongoose schemas
│   ├── routes/         Express routers
│   ├── middlewares/    auth (JWT cookie) + role authorization
│   ├── utils/          Cloudinary upload helpers
│   └── scripts/seed.js Bootstraps the first master/master_admin accounts
├── face-service/        FastAPI face-embedding microservice
│   └── app/
│       ├── main.py      API endpoints (/embedding, /embedding/average, /embedding/raw)
│       └── face_model.py InsightFace model loader
└── frontend/            React + Vite SPA
    └── src/
        ├── components/ui/   Design-system primitives (Button, Card, Modal, etc.)
        ├── components/shared/RoleUserManager.jsx  Generic account-management page
        ├── pages/            One folder per feature area
        ├── context/          Auth + Theme React contexts
        └── utils/api.js      Configured Axios instance
```

---

## 7. Tech stack

**Backend:** Express 4, Mongoose, JWT (httpOnly cookie auth), bcryptjs,
Cloudinary, ExcelJS (exports), Puppeteer (HTML-to-PDF dossier reports),
express-fileupload.

**Face service:** FastAPI, InsightFace (`buffalo_l`), ONNX Runtime,
OpenCV (headless), Gunicorn + Uvicorn workers.

**Frontend:** React 19, React Router 7, Tailwind CSS v4, lucide-react,
react-hot-toast, framer-motion, Mappls Web Maps SDK, react-webcam,
browser-image-compression.
