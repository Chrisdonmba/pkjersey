const route = require("express").Router();
const pageCont = require("../controllers/pageCont");


route.get("/", pageCont.get_home);
route.get("/club/:clubId", pageCont.getClubJerseys);
// route.get("/payment-success", pageCont.paymentSuccess);

module.exports = route;