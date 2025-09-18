import jwt from "jsonwebtoken";
import User from "../models/User.js";
const JWT_SECRET_KEY = "mysecretkey";


export const protectRoute = async (req, res, next) => {
    try {
        console.log("protect done 1");

        const token = req.cookies.jwt;

        if (!token) return res.status(401).json({ message: "no token , unauthorised" });
        console.log("protect done 2 token mil gya");


        const decoded = jwt.verify(token, JWT_SECRET_KEY);

        console.log("protect done key verify hogyi");


        if (!decoded) return res.status(401).json({ message: " token invalid" });

        const user = await User.findById(decoded.userId).select("-password");
        console.log("protect done user milgya");


        if (!user) return res.status(401).json({ message: "user not found" });

        req.user = user;
        console.log("protect done");
        next();
    } catch (error) {
        console.log("error in protect layer");
        res.status(500).json({ message: "error" });
    }
}