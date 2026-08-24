
const route = require("express").Router();
const authCont = require("../controllers/authCont");

route.post("/register", authCont.signup);
route.get("/login", authCont.get_login);
route.post("/login", authCont.login);


module.exports = route; 