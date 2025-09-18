// models/Account.js
import mongoose from "mongoose";

const accountSchema = new mongoose.Schema({
    accountNo: { type: String, unique: true, required: true }, // Encrypted
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    type: { type: String, enum: ["savings", "current"], required: true },

    balance: { type: mongoose.Schema.Types.Decimal128, required: true, default: 0.0 },

    history:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Transaction"
        

    }],

    createdAt: { type: Date, default: Date.now }
});

const Account =mongoose.model("Account", accountSchema);
export default Account;
