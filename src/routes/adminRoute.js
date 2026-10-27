const route = require('express').Router();
const adminCont = require('../controllers/adminCont');
const {checkAdmin} = require('../middlewares/authmiddlewares');
// const { upload } = require('../helpers/img_proccessor');
const { uploadLeague, uploadClub, uploadJersey } = require('../middlewares/upload')


route.get('/home', checkAdmin, adminCont.get_home),

route.get('/stock', checkAdmin, adminCont.get_stock), 

route.get('/add-jersey', checkAdmin, adminCont.get_add_jersey),

route.get("/view-jersey/:id", checkAdmin, adminCont.get_view_jersey);

route.get(
    "/stock/:id/delete",
    checkAdmin,
    adminCont.deleteJersey
);

route.get('/add-league&club', checkAdmin, adminCont.get_league_club),

route.get('/league&club', checkAdmin, adminCont.get_view_league_club),

route.get('/orders', checkAdmin, adminCont.get_orders), 

route.get('/view-order/:id', checkAdmin, adminCont.get_view_order),

route.get('/new-order', checkAdmin, adminCont.get_new_order),

route.get('/add-bank', checkAdmin, adminCont.get_add_bank),




// posts 

route.post('/leagues', checkAdmin, uploadLeague.single("logo"), adminCont.createLeague),
route.post('/club', checkAdmin, uploadClub.single("logo"), adminCont.create_club), 
route.post('/jerseys', checkAdmin, uploadJersey.array('images', 5), adminCont.createJersey);
// route.post('/update-jerseys', checkAdmin, uploadJersey.array('images', 5), adminCont.updateJersey);
route.post('/update-jerseys/:id', checkAdmin, uploadJersey.array('images', 5), adminCont.updateJersey);
route.post("/orders/:id/status", checkAdmin, adminCont.updateOrderStatus); 
route.post("/payment-methods", checkAdmin, adminCont.createPaymentMethod);


 

//Bank Account Management
route.get("/enable/:id", checkAdmin, adminCont.enableAccount);

route.get("/disable/:id", checkAdmin, adminCont.disableAccount);

route.get("/delete/:id", checkAdmin, adminCont.deleteAccount);


route.get(
    "/orders/payment-confirm/:id",
    checkAdmin,
    adminCont.confirmPayment
);


// edit league and club
route.get("/edit-league/:id", checkAdmin, adminCont.getEditLeaguePage);

route.put("/edit-league/:id", checkAdmin, uploadLeague.single("logo"), adminCont.editLeague);

// Simply change .get to .post
route.post("/leagues/:id/delete", checkAdmin, adminCont.deleteLeague);


// In your routes file:
route.get("/edit-club/:id", checkAdmin, adminCont.getEditClubPage);
route.put("/edit-club/:id", checkAdmin, uploadClub.single("logo"), adminCont.editClub);
route.get("/clubs/:id/delete", checkAdmin, adminCont.deleteClub);
    
module.exports = route;