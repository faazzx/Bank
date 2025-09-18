
import { listUsersWithAccounts, getBalanceinstant } from "../controllers/admin.controller.js";
import express from "express";
import { adminRouteProtect } from "../middleware/admin.middleware.js";

const router= express.Router();

router.get("/users", adminRouteProtect, listUsersWithAccounts);
router.get("/balance",adminRouteProtect, getBalanceinstant);

export default router;