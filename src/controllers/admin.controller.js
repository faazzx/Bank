import User from "../models/User.js";
import Account from "../models/Account.js";
import client from "../config/redis.js";

export async function listUsersWithAccounts(req, res) {
    try {
        // Fetch all users (without password)
        const users = await User.find({ role: "customer" }).select("-password ");

        const result = [];

        for (const user of users) {
            // Find all accounts for this user
            const accounts = await Account.find({ userId: user._id }).select("accountNo type -_id");

            result.push({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                accounts: accounts,
            });
        }

        res.status(200).json({
            message: "Users with accounts fetched successfully",
            users: result,
        });
    } catch (err) {
        console.error("❌ Error fetching users with accounts:", err.message);
        res.status(500).json({ message: "Server error", error: err.message });
    }
}

export async function getBalanceinstant(req, res){

    try {
        const{accountNo}= req.body;
        const cachedBalance = await client.get(`balance:${accountNo}`);

        if (cachedBalance) {
            return res.json({
                source: "redis-cache",
                balance: cachedBalance,
            });
        }

        const account = await Account.findOne({ accountNo });

        if (!account) {
            return res.status(404).json({ message: "Account not found" });
        }

        const balance = account.balance;

        // 3️⃣ Save in Redis with expiry (e.g., 60 seconds)
        await client.setEx(`balance:${accountNo}`, 60, balance.toString());

        res.json({
            source: "mongodb",
            balance,
        });

    } catch (error) {
        console.log("error in getting balance",error.message);
    }

}
