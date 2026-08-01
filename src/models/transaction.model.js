const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    fromAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: [true, "Transaction must be associated with a from account"],
      index: true,
    },
    toAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: [true, "Transaction must be associated with a to account"],
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: ["PENDING", "COMPLETED", "FAILED", "REVERSED"],
        message: "Status can be either PENDING, COMPLETE, FAILED or REVERSED",
        min: [0, "Transaction amount cannot be negative"],
      },
    },
    idempotencyKey: {
      type: String,
      required: [
        true,
        "Indempotency Ket is required for creating a transaction",
      ],
      unique: true,
      index: true,
    },
  },
  { timestamps: true },
);

const transactionModel = new mongoose.model("Transaction", transactionSchema);

module.exports = transactionModel;
