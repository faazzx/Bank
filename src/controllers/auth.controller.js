import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
const JWT_SECRET_KEY="mysecretkey";
import nodemailer from "nodemailer";
import Otp from "../models/Otp.js";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "rboy51718@gmail.com",
        pass: "vfgktfiusmdhbvf"
    },
});

async function sendOtpEmail(email, otp) {
    await transporter.sendMail({
        from: "faaz's Bank Project",
        to: email,
        suject: "your otp code",
        text: `${otp}. it is valid for 5 minutes`
    });
}

export async function signup(req, res) {
    const {username, email, password, role} = req.body;

    try {
        if (!email || !password || !username) {
            return res.status(400).json({ message: "All fields are required" });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be 6 characters" });
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: "Invalid email format" });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({ message: "User with same email already exists, user different one" });

        }

        //if not existing user

        const hashedPassword=await  bcrypt.hash(password,10);

        // now save the user

        const newUser = new User({
            username,
            email,
            password: hashedPassword,
            role: role || "customer",
        });

        await newUser.save();


        const token = jwt.sign(
            { id: newUser._id, role: newUser.role },
            JWT_SECRET_KEY ,
            { expiresIn: "1h" }
        );

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role,
            },
            token,
        });


    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
}





export async function login(req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: "Invalid email or password" });

        const isPasswordCorrect = await user.matchPassword(password);
        if (!isPasswordCorrect) return res.status(401).json({ message: "Wrong credentials" });

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Save OTP in database
        await Otp.create({ userId: user._id, otp });

        // Create Ethereal test account
        const testAccount = await nodemailer.createTestAccount();

        // Create transporter
        const transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });

        // Send OTP email
        const info = await transporter.sendMail({
            from: `"HDFC Clone" <${testAccount.user}>`,
            to: user.email,
            subject: "Your OTP Code",
            text: `Your OTP is ${otp}. It will expire in 5 minutes.`,
        });

        console.log("📩 OTP preview URL:", nodemailer.getTestMessageUrl(info));

        return res.status(200).json({ message: "OTP sent. Check console for preview URL (dev only)." });

    } catch (error) {
        console.log("❌ Error in login controller:", error.message);
        return res.status(500).json({ message: "Error in login", error: error.message });
    }
}



export async function verifyOtp(req, res) {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const record = await Otp.findOne({ userId: user._id, otp });
    if (!record) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // OTP is correct → delete it
    await Otp.deleteMany({ userId: user._id });

    // issue JWT
    const token = jwt.sign(
        { userId: user._id, role: user.role },
        JWT_SECRET_KEY ,
        { expiresIn: "1h" }
    );
    

    res.cookie("jwt", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 60 * 60 * 1000,
    });

    res.json({
        message: "✅ Login successful",
        token,
        user: { id: user._id, email: user.email, role: user.role },
    });
}

export async function logout(req, res) {
    res.clearCookie("jwt");
    res.status(200).json({ message: "log out successfull" });
}