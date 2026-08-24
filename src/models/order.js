
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({

    orderNumber: {
        type: String,
        unique: true,
        required: true
    },

    customerName: {
        type: String,
        required: true,
        trim: true
    },

    phone: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        trim: true,
        lowercase: true
    },

    address: {
        type: String,
        required: true
    },

    state: {
        type: String,
        default: ""
    },

    city: {
        type: String,
        default: ""
    },

    orderItems: [
        {
            jersey: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "jersey",
                required: true
            },

            jerseyName: {
                type: String,
                required: true
            },

            size: {
                type: String,
                required: true
            },

            quantity: {
                type: Number,
                required: true,
                min: 1
            },

            price: {
                type: Number,
                required: true
            }
        }
    ],

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },

    paymentMethod: {
        type: String,
        default: "Bank Transfer",
        enum: ["Bank Transfer"]
    },

    paymentProof: {
        type: String,
        default: ""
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

const Order = mongoose.model("order", orderSchema);


module.exports = Order;