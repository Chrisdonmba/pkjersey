const route = require("express").Router();
const orderCont = require("../controllers/orderCont");
const upload = require("../middlewares/upload");
const { uploadPaymentProof } = require('../middlewares/upload')




route.post("/checkout",  uploadPaymentProof.single("paymentProof"), orderCont.createOrder);
// route.get("/verify", orderCont.verifyPayment);


module.exports = route; 