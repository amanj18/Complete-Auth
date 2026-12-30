import dotenv from 'dotenv';
dotenv.config({ path: './.env' });

import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { connectToDB } from './db/connect.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import pingRoutes from './routes/ping.routes.js';
import { startPingConsumer } from './utils/rabbitmq.js';
import { deliverPingNotification } from './controllers/ping.controller.js';

const app = express();
const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1); // needed for secure cookies on Render
}

const configuredOrigins = process.env.FRONTEND_ORIGINS
  ? process.env.FRONTEND_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
  : [];

const allowedOrigins = new Set([
  'http://localhost:5173',
  'https://complete-auth-check.vercel.app',
  'https://complete-auth-jp9tdocig-amanjais160-8974s-projects.vercel.app',
  ...configuredOrigins,
]);

const vercelPreviewPattern = /^https:\/\/complete-auth-[a-z0-9-]+-amanjais160-8974s-projects\.vercel\.app$/;

app.use(cors({
  origin: function (origin, callback) {
      if (!origin || allowedOrigins.has(origin) || vercelPreviewPattern.test(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked for origin: ${origin}`));
      }
    },
    credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}));

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/ping", pingRoutes);

app.listen(PORT, () => {
  connectToDB();
  startPingConsumer(deliverPingNotification);
  console.log(`Server is running on http://localhost:${PORT}`);
});