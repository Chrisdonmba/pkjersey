const mongoose = require("mongoose");

const bankAccountSchema = new mongoose.Schema({

    bankName: {
        type: String,
        required: true
    },

    accountName: {
        type: String,
        required: true
    },

    accountNumber: {
        type: String,
        required: true
    },

    instructions: {
        type: String,
        default: ""
    },

    active: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

const BankAccount = mongoose.model("bankAccount", bankAccountSchema);

module.exports = BankAccount;

