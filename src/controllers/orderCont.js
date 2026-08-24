const Order = require("../models/order");
const Jersey = require("../models/jersey");
const BankAccount = require('../models/bank');
const { sendOrderEmails } = require("../helper/emailHandler");
const axios = require("axios");

function generateOrderNumber() {

  const random =
    Math.floor(
      1000 +
      Math.random() * 9000
    );

  return `JRS-${Date.now()}-${random}`;
}

module.exports = {

  createOrder: async (req, res) => {
    try {
      let {
        customerName,
        phone,
        email,
        address,
        state,
        city,
        paymentMethod,
        cart,
      } = req.body;

      if (!customerName || !phone || !address) {
        return res.status(400).json({
          success: false,
          message: "Please complete all required fields.",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please upload your payment proof.",
        });
      }

      if (!cart) {
        return res.status(400).json({
          success: false,
          message: "Cart is empty.",
        });
      }

      if (typeof cart === "string") {
        cart = JSON.parse(cart);
      }

      if (!Array.isArray(cart) || cart.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Cart is empty.",
        });
      }

      let totalAmount = 0;
      const orderItems = [];

      for (const item of cart) {
        const jersey = await Jersey.findById(item.id);

        if (!jersey) {
          return res.status(404).json({
            success: false,
            message: `${item.name} not found`,
          });
        }

        const sizeInfo = jersey.sizes.find(
          (size) => size.size === item.size
        );

        if (!sizeInfo) {
          return res.status(400).json({
            success: false,
            message: `${jersey.name} (${item.size}) is unavailable`,
          });
        }

        if (sizeInfo.quantity < item.qty) {
          return res.status(400).json({
            success: false,
            message: `${jersey.name} (${item.size}) has only ${sizeInfo.quantity} left`,
          });
        }

        const price = jersey.discountPrice || jersey.price;
        totalAmount += price * item.qty;

        orderItems.push({
          jersey: jersey._id,
          jerseyName: jersey.name,
          size: item.size,
          quantity: item.qty,
          price,
        });
      }

      const order = await Order.create({
        orderNumber: generateOrderNumber(),
        customerName,
        phone,
        email,
        address,
        state,
        city,
        orderItems,
        totalAmount,
        paymentMethod: paymentMethod || "Bank Transfer",
        paymentProof: "/uploads/payments/" + req.file.filename,
        paymentStatus: "Pending",
        orderStatus: "Pending",
      });

      // Send emails cleanly via external helper
      await sendOrderEmails({
        order,
        customerName,
        phone,
        email,
        address,
        city,
        state,
        totalAmount,
        file: req.file,
      });

      return res.status(201).json({
        success: true,
        message:
          "Order submitted successfully. Your payment is awaiting verification.",
        orderNumber: order.orderNumber,
      });
    } catch (err) {
      console.log(err);
      return res.status(500).json({
        success: false,
        message: "Something went wrong.",
      });
    }
  },


  // verifyPayment: async (req, res) => {

  //     try {

  //         const reference = req.query.reference;

  //         if (!reference) {

  //             return res.redirect("/");

  //         }

  //         const response = await axios.get(

  //             `https://api.paystack.co/transaction/verify/${reference}`,

  //             {
  //                 headers: {
  //                     Authorization:
  //                         `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
  //                 }
  //             }

  //         );

  //         const paymentData = response.data.data;

  //         if (
  //             paymentData.status === "success"
  //         ) {

  //             const order = await Order.findOne({
  //                 paymentReference: reference
  //             });

  //             if (!order) {

  //                 return res.redirect("/");

  //             }

  //             /*
  //             |--------------------------------------------------------------------------
  //             | Prevent duplicate processing
  //             |--------------------------------------------------------------------------
  //             */

  //             if (order.paymentStatus !== "Paid") {

  //                 order.paymentStatus = "Paid";

  //                 order.orderStatus = "Processing";

  //                 await order.save();

  //                 for (const item of order.orderItems) {

  //                     const jersey =
  //                         await Jersey.findById(item.jersey);

  //                     if (!jersey) continue;

  //                     const sizeIndex =
  //                         jersey.sizes.findIndex(
  //                             s => s.size === item.size
  //                         );

  //                     if (sizeIndex !== -1) {

  //                         jersey.sizes[sizeIndex].quantity -=
  //                             item.quantity;

  //                         if (
  //                             jersey.sizes[sizeIndex].quantity < 0
  //                         ) {

  //                             jersey.sizes[sizeIndex].quantity = 0;

  //                         }

  //                     }

  //                     await jersey.save();

  //                 }

  //             }

  //             return res.redirect("http://localhost:9050/?payment=success&clearCart=true");

  //         }

  //         return res.redirect("http://localhost:9050/?payment=failed");

  //     }
  //     catch (err) {

  //         console.log(err);

  //         return res.redirect("http://localhost:9050/?payment=failed");

  //     }

  // }
} 