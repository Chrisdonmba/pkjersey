
const mongoose = require('mongoose');

const dbConnection = async () => {
    try {
        await mongoose.connect(process.env.DB_URL);
        // console.log("Db connected");
    } catch (err) { 
        console.error(err);
    }
};

module.exports = { dbConnection };


// const mongoose = require('mongoose');

// const dbConnection = async () => {
//         await mongoose.connect('mongodb://127.0.0.1/pokocloth')
// }

// module.exports = {dbConnection}




