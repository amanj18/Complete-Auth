import express from "express";
import verifyToken from "../middleware/verifyToken.js";
import { sendPing, subscribePush } from "../controllers/ping.controller.js";

const router = express.Router();

router.post("/subscribe", verifyToken, subscribePush);
router.post("/send", verifyToken, sendPing);

export default router;
