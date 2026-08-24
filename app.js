const express = require('express');
require('dotenv').config();

const authRoute = require('./src/routes/authRoute');
const pageRoute = require('./src/routes/pageRoute');
const adminRoute = require('./src/routes/adminRoute');
const orderRoute = require('./src/routes/orderRoute');
// const userRoute = require('./src/routes/userRoute');      

const { dbConnection } = require('./src/config/dbConfig');
const cookieParser = require('cookie-parser');   

const path = require('path')  

const app = express();

const port = process.env.APP_PORT || 9050;  

app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


app.use('/', pageRoute);
app.use('/auth', authRoute); 
app.use('/admin', adminRoute);
app.use('/order', orderRoute)
// app.use('/user', userRoute);

app.set('view engine', 'ejs');

app.use(express.static(path.join(__dirname, '/public')));
 

dbConnection()
 .then(() =>console.log('Db connected'))
 .catch((e)=>console.log('Error:', e));


app.listen(port, () => {
  console.log(`app listening at ${port}`);
});


