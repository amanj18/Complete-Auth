# Ping Me — Real-Time Testing & Security Assessment Report

**Target Environment:** `https://complete-auth-rj5k.onrender.com` (Backend) + `https://pingme-now.vercel.app` (Frontend)  
**Test Tooling:** Node.js concurrent `fetch` (`Promise.all`) against `POST /api/ping/send`

---

## 1. Load & Stress Testing (Async RabbitMQ Queue)

| Test Scenario | Concurrent Requests | `202 Accepted` | `ERR` (Socket / TLS) | Total Time | Notes |
| --- | --- | --- | --- | --- | --- |
| Burst Test (Warm) | 69 simultaneous | **69** (100%) | 0 | 4,214 ms | Zero dropped requests |
| Burst Test (100) | 100 simultaneous | **100** (100%) | 0 | 3,873 ms | Zero dropped requests (~25.8 req/s) |

**Key Takeaways:**
- Under concurrent bursts of **69** and **100** simultaneous requests, **Express + RabbitMQ (`ping_notifications`)** queued **100%** of requests in ~3.8–4.2s on Render (`0.15 CPU`, `512 MB RAM`).

---

## 2. Notification Collapsing & Client Resilience

- **Server-Side (`topic: "ping-me"`):** FCM/Autopush overwrites pending queued pushes for the same topic when a device is idle.
- **Client-Side (`tag: "ping-me"` + `renotify: true` in `frontend/public/sw.js`):** Rapid bursts collapse into **1–3 OS notifications** on the recipient's device instead of stacking dozens of banners.

---

## 3. Authentication, Authorization & CORS Testing

- **JWT Session Validation:** Requests with an expired or invalidated `jwt` cookie (`tokenVersion` mismatch) were rejected with `401 Unauthorized` (`Session expired. Please log in again.`).
- **CORS Enforcement:** Requests from non-whitelisted origins were blocked by `cors` middleware; `https://pingme-now.vercel.app` and `http://localhost:5173` are explicitly allowed.
- **OAuth 2.0 + OIDC:** Uses `initCodeClient` (Authorization Code flow) so `GOOGLE_CLIENT_SECRET` and `access_token`/`id_token` exchange stay strictly server-side.
