# kavi.live — Path B Production Deploy Checklist

This repo runs seamlessly in two modes:
- **Local dev (`npm run dev`):** Atomic `data/board-store.json` + `public/uploads/` + local `/admin` dev bypass (zero cloud keys required).
- **Production Path B (Vercel):** **Upstash Redis** (board state, concurrent lock, presence TTL, rate limits) + **Vercel Blob** (`/admin` media uploads) + **Auth.js v5 Google OAuth** (`codecraftkavya@gmail.com` only).

---

## 1. Environment Variables (Vercel)
Copy from `.env.example`:
```env
AUTH_SECRET=<generate with: npx auth secret>
AUTH_URL=https://kavi.live
GOOGLE_CLIENT_ID=<from Google Cloud Console>
GOOGLE_CLIENT_SECRET=<from Google Cloud Console>
ADMIN_EMAIL=codecraftkavya@gmail.com
UPSTASH_REDIS_REST_URL=<from Upstash Console>
UPSTASH_REDIS_REST_TOKEN=<from Upstash Console>
BLOB_READ_WRITE_TOKEN=<from Vercel Storage -> Blob>
NEXT_PUBLIC_CAL_URL=<optional Cal.com URL>
```

## 2. Google OAuth Setup (`next-auth@^5.0.0-beta.32`)
In Google Cloud Console → Credentials → OAuth 2.0 Client IDs, add:
- **Authorized JavaScript origins:**
  - `http://localhost:3000`
  - `https://kavi.live`
- **Authorized redirect URIs:**
  - `http://localhost:3000/api/auth/callback/google`
  - `https://kavi.live/api/auth/callback/google`

Security guarantees:
- `signIn` checks **both** `profile.email_verified === true` AND `user.email.toLowerCase() === ADMIN_EMAIL`.
- `requireAdmin()` re-verifies `session.user.email` on every admin API route and **fails closed (`403`)** in production whenever env vars are missing or unauthenticated.
- Local bypass is strictly disabled when `NODE_ENV === "production"` OR `DISABLE_LOCAL_ADMIN_BYPASS=true`.

## 3. Upstash Redis Setup & Sync CLI
Create a serverless Redis database on Upstash and copy its REST URL & Token.

- **Auto-seed on first cold start:** When `kavi:board:state` is missing, `readStoreAsync()` seeds it safely via `SET ... NX` from the bundled `data/board-store.json` (`outputFileTracingIncludes` in `next.config.mjs`).
- **Manual seed (safe, won't overwrite existing):**
  ```bash
  UPSTASH_REDIS_REST_URL=... UPSTASH_REDIS_REST_TOKEN=... npm run redis:seed
  ```
- **Force overwrite (use with care):**
  ```bash
  UPSTASH_REDIS_REST_URL=... UPSTASH_REDIS_REST_TOKEN=... npm run redis:seed -- --force
  ```
- **Back up live Redis edits to `data/board-store.backup.json`:**
  ```bash
  UPSTASH_REDIS_REST_URL=... UPSTASH_REDIS_REST_TOKEN=... npm run redis:pull
  ```

## 4. Vercel Blob Upload Limits
- `POST /api/upload` is admin-protected and supports images (`png`, `jpg`, `jpeg`, `webp`, `gif`), audio (`mp3`, `m4a`, `wav`, `ogg`), and video (`mp4`, `webm`).
- Server upload body limit is **`4 MB`**. Existing files in `public/uploads/` remain untouched and continue serving directly.

## 5. Deploy & Verify
```bash
npm run build
npx vercel --prod
```
After deploying:
1. Open `https://kavi.live` — confirm board loads with curated content.
2. Open `https://kavi.live/admin` — confirm Google Sign-In screen appears (no admin JSON leaked before sign-in).
3. Sign in with `codecraftkavya@gmail.com` — confirm `/admin` opens and saving updates `kavi.live`.
4. Submit a test poll vote / note / respect — confirm it persists across reloads.
