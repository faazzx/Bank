import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { transfer } from "../controllers/transaction.controller.js";

const router = express.Router();

router.post("/transfer", protectRoute, transfer);

export default router;