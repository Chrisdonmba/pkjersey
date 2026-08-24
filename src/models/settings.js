const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema({

    siteName: String,

    whatsappNumber: String,

    supportEmail: String,

    bankName: String,

    accountNumber: String,

    accountName: String,

    deliveryFee: {
        type: Number,
        default: 0
    }

});

module.exports = mongoose.model("Settings", settingsSchema);