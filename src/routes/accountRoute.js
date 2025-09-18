import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { createAccount, getAccounts, getBalance, transactionHistory } from "../controllers/account.controller.js";

const router= express.Router();


router.post("/create", protectRoute, createAccount);
router.get("/my",protectRoute, getAccounts);
router.get("/balance", protectRoute, getBalance);
router.get("/history", protectRoute, transactionHistory);

export default router;