// models/Transaction.js
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    fromAccount: { type: String, required: true }, // Encrypted account number
    toAccount: { type: String, required: true },
    amount: { type: mongoose.Schema.Types.Decimal128, required: true },

    status: { type: String, enum: ["pending", "success", "failed"], default: "pending" },
 // Secure random token

    createdAt: { type: Date, default: Date.now }
});

const Transaction = mongoose.model("Transaction", transactionSchema);
export default Transaction;
