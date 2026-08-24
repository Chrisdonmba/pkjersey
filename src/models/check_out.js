const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({

    orderNumber: {
        type: String,
        unique: true
    },

    customerName: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    email: String,

    address: {
        type: String,
        required: true
    },

    state: String,

    city: String,

    orderItems: [
        {
            jersey: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "jersey"
            },

            jerseyName: String,

            size: String,

            quantity: Number,

            price: Number
        }
    ],

    totalAmount: {
        type: Number,
        required: true
    },

    paymentMethod: {
        type: String,
        enum: [
            "Bank Transfer",
            "Card",
            "Paystack"
        ]
    },

    paymentStatus: {
        type: String,
        enum: [
            "Pending",
            "Paid",
            "Failed"
        ],
        default: "Pending"
    },

    orderStatus: {
        type: String,
        enum: [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ],
        default: "Pending"
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Order", orderSchema);