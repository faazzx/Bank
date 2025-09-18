import jwt from "jsonwebtoken";
import User from "../models/User.js";
const JWT_SECRET_KEY = "mysecretkey";


export const adminRouteProtect = async (req, res, next) =>{
    try {
        

        const token = req.cookies.jwt;

        if (!token) return res.status(401).json({ message: "no token , unauthorised" });


        const decoded = jwt.verify(token, JWT_SECRET_KEY);



        if (!decoded) return res.status(401).json({ message: " token invalid" });

        const user = await User.findById(decoded.userId).select("-password");


        if (!user) return res.status(401).json({ message: "user not found" });

        if (user.role != "admin") return res.status(401).json({ message: "Access Denied" });

        req.user = user;
        next();
    } catch (error) {
        console.log("error in protect layer");
        res.status(500).json({ message: "error" });
    }
}