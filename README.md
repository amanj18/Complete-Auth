# Ping Me — Complete Auth & Async Notification Platform

A full-stack MERN authentication and notification application featuring **Email/Password Auth**, **OTP Email Verification**, **Google OAuth 2.0 (Authorization Code + OIDC)**, **Web Push Notifications**, and **Asynchronous Message Queuing with RabbitMQ**.

---

## Features

- **Authentication & Security**
  - Email & password signup/login with `bcrypt` hashing and `httpOnly` JWT cookies.
  - Token versioning for session invalidation.
  - **6-digit OTP** email verification and password reset flow.
  - **Google OAuth 2.0 Authorization Code + OIDC** (`initCodeClient` popup → backend `code` exchange for `access_token` & `id_token` → `verifyIdToken`).
- **Ping Notifications**
  - Send pings using a friend's **Ping ID** (e.g., `amanjais160`) or full email.
  - **Web Push Notifications** via `web-push` (VAPID) with `topic: "ping-me"` collapsing and Service Worker (`sw.js`) `tag: "ping-me"` grouping.
  - **Automatic Email Fallback** via **Brevo API** when the recipient has no active push subscription.
  - **Asynchronous Queueing** with **RabbitMQ** (`amqplib`) so `POST /api/ping/send` responds immediately (`202 Accepted`) while a background consumer delivers the push/email.
  - **Latest Pings (`/ping-history`):** Stores the last 10 sent & received pings per user (`$slice: 10`) with one-click **Quick Ping** pre-fill and **Clear All**.
  - **Home Page Quick Ping:** Personalized card showing your most-pinged contact for one-tap pinging.

---

## System Architecture

```mermaid
flowchart LR
    User["End User (Browser)"] -->|React + Vite :5173| FE["Frontend"]
    FE -->|REST API + Cookies :5000| BE["Express Backend"]
    BE --> DB[(MongoDB)]
    BE -->|Code Exchange| Google["Google OAuth 2.0"]
    BE -->|Publish Job| RMQ["RabbitMQ (CloudAMQP)"]
    RMQ -->|Consume Job| Worker["Ping Consumer"]
    Worker -->|1. Web Push| Push["Browser Push Service (FCM / Autopush)"]
    Push --> SW["Service Worker (sw.js)"]
    Worker -->|2. Fallback Email| Brevo["Brevo Email API"]
```

---

## Message Queue (RabbitMQ) Working Flow

```mermaid
sequenceDiagram
    actor Sender as Sender (Browser)
    participant API as Express API (/api/ping/send)
    participant RMQ as RabbitMQ (ping_notifications)
    participant Worker as Ping Consumer (deliverPingNotification)
    participant Push as FCM / Autopush
    participant SW as Recipient Service Worker (sw.js)
    participant DB as MongoDB (pingHistory)

    Sender->>API: POST /api/ping/send { recipientEmail, message }
    API->>RMQ: Publish job (persistent: true)
    API-->>Sender: 202 Accepted { delivery: "queued" }
    RMQ->>Worker: Consume job (prefetch: 1)
    Worker->>DB: Lookup recipient by Ping ID or email
    alt Has Push Subscription
        Worker->>Push: webpush.sendNotification (topic: "ping-me")
        Push->>SW: Push event
        SW->>SW: showNotification (tag: "ping-me")
    else No Push Subscription
        Worker->>Worker: Fallback to Brevo Email API
    end
    Worker->>DB: Save to sender & recipient pingHistory ($slice: 10)
    Worker->>RMQ: ch.ack(msg)
```

---

## Google OAuth 2.0 (Authorization Code + OIDC) Flow

```mermaid
sequenceDiagram
    actor User as End User (Browser)
    participant FE as Frontend (localhost:5173)
    participant Google as Google OAuth 2.0 Server
    participant BE as Backend (localhost:5000)
    participant DB as MongoDB

    User->>FE: Clicks "Continue / Sign up with Google"
    FE->>Google: initCodeClient.requestCode() (scope: openid email profile)
    User->>Google: Selects account & consents in popup
    Google-->>FE: Returns one-time Authorization Code (response.code)
    FE->>BE: POST /api/auth/google { code }
    BE->>Google: googleClient.getToken(code) + GOOGLE_CLIENT_SECRET
    Google-->>BE: Returns { access_token, id_token }
    BE->>BE: verifyIdToken(id_token, GOOGLE_CLIENT_ID)
    BE->>DB: Find or create user by email
    DB-->>BE: User record
    BE-->>FE: Set-Cookie (jwt) + 200 OK JSON user object
```

---

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Axios, React Router, React Toastify
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, `google-auth-library`, `web-push`, `amqplib`
- **Services:** Google Cloud OAuth 2.0, CloudAMQP (RabbitMQ), Brevo (Transactional Email), MongoDB Atlas

---

## Installation & Setup Guide

### 1. Clone & Install Dependencies

```bash
git clone <your-repo-url>
cd Complete-AUTH

# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Configure Backend Environment (`.env`)

Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

# Google OAuth 2.0
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Web Push (VAPID)
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
VAPID_SUBJECT=mailto:admin@pingme.app

# Brevo Email API
BREVO_API_KEY=your_brevo_api_key
SENDER_EMAIL=your_verified_sender_email

# RabbitMQ (CloudAMQP Free Tier)
RABBITMQ_URL=amqps://user:pass@host/vhost
```

### 3. Configure Frontend Environment (`frontend/.env`)

```env
VITE_BACKEND_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_VAPID_PUBLIC_KEY=your_vapid_public_key
```

### 4. Run the Application

```bash
# Start Backend (from root)
npm run dev

# Start Frontend (from frontend/)
cd frontend
npm run dev
```

- Frontend runs on `http://localhost:5173`
- Backend runs on `http://localhost:5000`
