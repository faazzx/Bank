import cron from "node-cron";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import mongoose from "mongoose";

const INTEREST_RATE = 0.03; // 3% annual

function startMonthlyJob() {
    // Run every 1st of the month at midnight
    cron.schedule("0 0 1 * *", async () => {
        console.log("📅 Running monthly interest + statement job...");

        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            const accounts = await Account.find({ type: "savings" }).session(session);

            for (const account of accounts) {
                const openingBalance = parseFloat(account.balance.toString());

                // Calculate monthly interest
                const interest = openingBalance * (INTEREST_RATE / 12);

                // Update balance
                account.balance = mongoose.Types.Decimal128.fromString(
                    (openingBalance + interest).toString()
                );
                await account.save({ session });

                // Create statement
                const transaction = new Transaction({
                    fromAccount: "Admin",
                    toAccount: account.accountNo,
                    amount: interest,
                    type: "transfer",
                    status: "success",
                });

                await transaction.save({ session });
                account.history.push(transaction._id);
                await account.save({ session });
            }

            await session.commitTransaction();
            console.log("✅ Monthly statements + interest applied");
        } catch (err) {
            await session.abortTransaction();
            console.error("❌ Monthly job failed:", err.message);
        } finally {
            session.endSession();
        }
    });
}

// 👉 export the function
export default startMonthlyJob;
