import express from "express";
import verifyToken from "../middleware/verifyToken.js";
import { clearPingHistory, getPingHistory, sendPing, subscribePush } from "../controllers/ping.controller.js";

const router = express.Router();

router.post("/subscribe", verifyToken, subscribePush);
router.post("/send", verifyToken, sendPing);
router.get("/history", verifyToken, getPingHistory);
router.delete("/history", verifyToken, clearPingHistory);

export default router;
