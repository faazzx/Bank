import express from "express";
import { connectDB} from "./config/db.js";
import "dotenv/config" ;
import authRoutes from "./routes/authRoute.js" ;
import accountRoutes from "./routes/accountRoute.js";
import cookieParser from "cookie-parser";
import transactionRoutes from "./routes/transactionRoute.js";
import startMonthlyJob from "./job/monthlyinterest.js";
import adminRoutes from "./routes/adminRoute.js";

const app = express();
startMonthlyJob();
app.use(express.json());
app.use(cookieParser());



app.use("/api/auth", authRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/transaction", transactionRoutes);
app.use("/api/admin", adminRoutes);

app.listen(3000, () => {
    connectDB();
    console.log("Server running at http://localhost:3000");
    
});
