import express from "express";
import { signup, login, logout, verifyOtp } from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
const router= express.Router();


router.post("/signup", signup);
router.post("/login",  login);
router.post("/verifyotp",verifyOtp);
router.post("/logout", protectRoute,  logout);

export default router;