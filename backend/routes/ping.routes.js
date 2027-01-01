import express from "express";
import rateLimit from "express-rate-limit";
import verifyToken from "../middleware/verifyToken.js";
import { clearPingHistory, getPingHistory, sendPing, subscribePush } from "../controllers/ping.controller.js";

const router = express.Router();

// const pingLimiter = rateLimit({
//   windowMs: 60 * 1000, // 1 minute
//   max: 60, // max 60 pings per minute per user
//   keyGenerator: (req) => req.user?._id?.toString() || req.ip,
//   standardHeaders: true,
//   legacyHeaders: false,
//   message: {
//     message: "Too many pings! Please wait a minute before sending more.",
//     success: false,
//   },
// });

router.post("/subscribe", verifyToken, subscribePush);
router.post("/send", verifyToken, sendPing);
router.get("/history", verifyToken, getPingHistory);
router.delete("/history", verifyToken, clearPingHistory);

export default router;
