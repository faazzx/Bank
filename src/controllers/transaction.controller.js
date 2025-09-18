import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import mongoose from "mongoose";
import client from "../config/redis.js";

export async function transfer(req, res) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { fromAccount, toAccount, amount } = req.body;

        if (!fromAccount || !toAccount || !amount) {
            return res.status(400).json({ message: "All fields are required" });
        }

        if (fromAccount === toAccount) {
            return res.status(400).json({ message: "Cannot transfer to the same account" });
        }

        const amt = parseFloat(amount);
        if (amt <= 0) {
            return res.status(400).json({ message: "Amount must be greater than 0" });
        }

        // Attach session to queries
        const fromexists = await Account.findOne({ accountNo: fromAccount }).session(session);
        const toexists = await Account.findOne({ accountNo: toAccount }).session(session);

        if (fromexists.userId != req.user.id) return res.status(400).json({ message: "Enter your account number not someone else's" });

        if (!fromexists) {
            return res.status(404).json({ message: "Sender account not found" });
        }

        if (!toexists) {
            return res.status(404).json({ message: "Receiver account not found" });
        }

        const fromBalance = parseFloat(fromexists.balance.toString());
        const toBalance = parseFloat(toexists.balance.toString());

        if (fromBalance < amt) {
            return res.status(400).json({ message: "Insufficient balance" });
        }

        // Update balances
        fromexists.balance = mongoose.Types.Decimal128.fromString((fromBalance - amt).toString());
        toexists.balance = mongoose.Types.Decimal128.fromString((toBalance + amt).toString());

        //update in redis too 
        await client.setEx(`balance:${fromexists.accountNo}`, 400, (fromBalance-amt).toString());
        await client.setEx(`balance:${toexists.accountNo}`, 400, (toBalance+amt).toString());

        await fromexists.save({ session });
        await toexists.save({ session });

        // Save transaction
        const transaction = new Transaction({
            fromAccount: fromexists._id,
            toAccount: toexists._id,
            amount: mongoose.Types.Decimal128.fromString(amt.toString()),
            type: "transfer",
            status: "success",
        });

        await transaction.save({ session });

        // Push transaction into history
        fromexists.history.push(transaction._id);
        toexists.history.push(transaction._id);

        await fromexists.save({ session });
        await toexists.save({ session });

        // Commit transaction
        await session.commitTransaction();
        session.endSession();

        res.status(201).json({
            message: "Transfer successful",
            transaction,
        });
    } catch (error) {
        // Rollback if error
        await session.abortTransaction();
        session.endSession();
        console.error("❌ Transfer error:", error.message);
        res.status(500).json({ message: "Server error", error: error.message });
    }
}
