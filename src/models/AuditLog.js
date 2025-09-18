// models/AuditLog.js
const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    action: { type: String, required: true }, // e.g., "TRANSFER", "LOGIN", "BALANCE_CHECK"
    details: { type: Object }, // Flexible payload (amount, accountNo, etc.)

    ip: { type: String },
    timestamp: { type: Date, default: Date.now }
}, { versionKey: false });

// Prevent deletion
auditLogSchema.pre("remove", function (next) {
    next(new Error("Audit logs cannot be deleted"));
});

module.exports = mongoose.model("AuditLog", auditLogSchema);
